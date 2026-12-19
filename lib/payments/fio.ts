import 'server-only'

import { sendRegistrationEmail, emailConfigured, type RegistrationEmailKind } from '@/lib/email/registrationEmails'
import { writeClient } from '@/sanity/lib/writeClient'

// Párování příchozích plateb z Fio banky s přihláškami podle variabilního symbolu.
// Fio API: https://www.fio.cz/docs/cz/API_Bankovnictvi.pdf (token jen pro čtení, max. 1 dotaz / 30 s)

type FioColumn<T> = { value: T } | null
type FioTransaction = {
  column22: FioColumn<number> // ID pohybu
  column0: FioColumn<string> // Datum, např. „2026-10-15+0200“
  column1: FioColumn<number> // Objem
  column14: FioColumn<string> // Měna
  column2?: FioColumn<string> // Protiúčet
  column3?: FioColumn<string> // Kód banky
  column10?: FioColumn<string> // Název protiúčtu
  column5?: FioColumn<string> // VS
  column16?: FioColumn<string> // Zpráva pro příjemce
  column7?: FioColumn<string> // Uživatelská identifikace
}

export type IncomingPayment = {
  transactionId: string
  date: string
  amount: number
  variableSymbol: string | null
  sender: string | null
  senderAccount: string | null
  message: string | null
}

export class FioRateLimitError extends Error {}

const isoDate = (date: Date) => date.toISOString().slice(0, 10)

/** Stáhne příchozí platby v CZK za posledních `days` dní. */
export async function fetchFioIncoming(days = 60): Promise<IncomingPayment[]> {
  const token = process.env.FIO_API_TOKEN
  if (!token) throw new Error('Chybí FIO_API_TOKEN')
  const to = new Date()
  const from = new Date(to.getTime() - days * 86_400_000)
  const response = await fetch(
    `https://fioapi.fio.cz/v1/rest/periods/${encodeURIComponent(token)}/${isoDate(from)}/${isoDate(to)}/transactions.json`,
    { cache: 'no-store' },
  )
  if (response.status === 409) throw new FioRateLimitError('Fio dovoluje jeden dotaz za 30 sekund. Zkuste to prosím za chvíli.')
  if (!response.ok) throw new Error(`Fio API odpovědělo ${response.status}`)

  const json = (await response.json()) as {
    accountStatement?: { transactionList?: { transaction?: FioTransaction[] } }
  }
  const transactions = json.accountStatement?.transactionList?.transaction ?? []
  return transactions
    .filter((tx) => (tx.column1?.value ?? 0) > 0 && (tx.column14?.value ?? 'CZK') === 'CZK' && tx.column22?.value)
    .map((tx) => ({
      transactionId: String(tx.column22!.value),
      date: (tx.column0?.value ?? '').slice(0, 10),
      amount: tx.column1!.value,
      variableSymbol: tx.column5?.value?.replace(/^0+/, '') || null,
      sender: tx.column10?.value ?? null,
      senderAccount: tx.column2?.value ? `${tx.column2.value}${tx.column3?.value ? `/${tx.column3.value}` : ''}` : null,
      message: tx.column16?.value ?? tx.column7?.value ?? null,
    }))
}

export type SyncResult = {
  fetched: number
  new: number
  matched: number
  unmatched: number
  markedPaid: number
  receiptsSent: number
}

type RegistrationPayment = {
  _id: string
  payment: { status?: string; amountDue?: number; amountPaid?: number; receiptSentAt?: string } | null
  dueFallback: number | null
  bankSum: number | null
}

/**
 * Uloží nové platby (každou jen jednou), spáruje je podle VS a přepočítá zaplacené částky.
 * Přepočítá i přihlášky, ke kterým někdo platbu přiřadil ručně ve Studiu.
 */
export async function processIncomingPayments(payments: IncomingPayment[]): Promise<SyncResult> {
  const ids = payments.map((payment) => `bankPayment-${payment.transactionId}`)
  const existing = new Set(await writeClient.fetch<string[]>('*[_id in $ids]._id', { ids }))
  const fresh = payments.filter((payment) => !existing.has(`bankPayment-${payment.transactionId}`))

  // Přihlášky podle variabilního symbolu (zrušené se nepárují)
  const symbols = [...new Set(fresh.map((payment) => payment.variableSymbol).filter(Boolean))] as string[]
  const byVs = new Map(
    (
      await writeClient.fetch<{ _id: string; vs: string }[]>(
        `*[_type in ["campRegistration", "adultRegistration"] && payment.variableSymbol in $symbols && status != "cancelled"]{ _id, "vs": payment.variableSymbol }`,
        { symbols },
      )
    ).map((registration) => [registration.vs, registration._id]),
  )

  let matched = 0
  if (fresh.length) {
    const tx = writeClient.transaction()
    for (const payment of fresh) {
      const registrationId = payment.variableSymbol ? byVs.get(payment.variableSymbol) : undefined
      if (registrationId) matched++
      tx.createIfNotExists({
        _id: `bankPayment-${payment.transactionId}`,
        _type: 'bankPayment',
        status: registrationId ? 'matched' : 'unmatched',
        ...(registrationId ? { registration: { _type: 'reference', _ref: registrationId, _weak: true } } : {}),
        transactionId: payment.transactionId,
        date: payment.date,
        amount: payment.amount,
        variableSymbol: payment.variableSymbol ?? undefined,
        sender: payment.sender ?? undefined,
        senderAccount: payment.senderAccount ?? undefined,
        message: payment.message ?? undefined,
      })
    }
    await tx.commit()
  }

  // Přepočet: součet spárovaných plateb → zaplaceno / záloha. Částku nikdy nesnižujeme
  // (mohla být zaplacena i hotově a označena ručně tlačítkem „Zaplaceno“).
  const registrations = await writeClient.fetch<RegistrationPayment[]>(`
    *[_type in ["campRegistration", "adultRegistration"] && _id in *[_type == "bankPayment" && status == "matched"].registration._ref]{
      _id, payment,
      "dueFallback": select(_type == "campRegistration" => season->pricing.price, event->price),
      "bankSum": math::sum(*[_type == "bankPayment" && status == "matched" && registration._ref == ^._id].amount)
    }`)

  let markedPaid = 0
  const receipts: { id: string; kind: RegistrationEmailKind }[] = []
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(new Date())
  for (const registration of registrations) {
    const due = registration.payment?.amountDue ?? registration.dueFallback ?? 0
    const before = registration.payment?.amountPaid ?? 0
    const paid = Math.max(before, registration.bankSum ?? 0)
    const status = registration.payment?.status === 'refunded' ? 'refunded' : due && paid >= due ? 'paid' : paid > 0 ? 'partial' : 'unpaid'
    if (paid === before && status === registration.payment?.status) continue

    await writeClient
      .patch(registration._id)
      .setIfMissing({ payment: { _type: 'payment' } })
      .set({
        'payment.amountPaid': paid,
        'payment.status': status,
        ...(status === 'paid' && registration.payment?.status !== 'paid' ? { 'payment.paidAt': today } : {}),
      })
      .commit()
    if (status === 'paid' && registration.payment?.status !== 'paid') {
      markedPaid++
      if (!registration.payment?.receiptSentAt) receipts.push({ id: registration._id, kind: 'received' })
    } else if (status === 'partial' && paid > before) {
      receipts.push({ id: registration._id, kind: 'partial' })
    }
  }

  // Potvrzení platby rodičům (celé, nebo jen části s údaji k doplacení)
  let receiptsSent = 0
  if (emailConfigured()) {
    for (const [index, { id, kind }] of receipts.entries()) {
      if (index) await new Promise((resolve) => setTimeout(resolve, 600))
      const result = await sendRegistrationEmail(kind, id)
      if (result.ok) receiptsSent++
      else console.error('Potvrzení platby neodešlo', id, result.error)
    }
  }

  return { fetched: payments.length, new: fresh.length, matched, unmatched: fresh.length - matched, markedPaid, receiptsSent }
}

/** Celá synchronizace: stáhnout z Fio a zpracovat. */
export async function syncFioPayments() {
  return processIncomingPayments(await fetchFioIncoming())
}
