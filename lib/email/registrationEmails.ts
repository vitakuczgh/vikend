import 'server-only'

import { Resend } from 'resend'

import { urlFor } from '@/sanity/lib/image'
import { writeClient } from '@/sanity/lib/writeClient'

import { formatDateRange } from '../format'
import { invoicePdfFor } from '../invoice/invoice'
import { czechAccountToIban, qrPng, spdPayload } from '../payments/qr'
import { renderEmail } from './template'

export type RegistrationEmailKind = 'confirmation' | 'reminder' | 'received'

type RegistrationData = {
  _id: string
  _type: 'campRegistration' | 'adultRegistration'
  firstName: string | null
  lastName: string | null
  email: string | null
  status: string | null
  payment: { status?: string; amountDue?: number; amountPaid?: number; variableSymbol?: string } | null
  event: { label: string | null; price: number | null; startDate: string | null; endDate: string | null; place: string | null } | null
}

type SettingsData = {
  title: string | null
  bankAccount: string | null
  contact: { person?: string; email?: string; phone?: string } | null
  logo: { asset?: { _ref: string } } | null
  confirmationEmail: { subject?: string; body?: string } | null
  waitlistEmail: { subject?: string; body?: string } | null
  paymentReceivedEmail: { subject?: string; body?: string } | null
  paymentReminder: { subject?: string; body?: string } | null
}

const REGISTRATION_QUERY = `*[_id == $id][0]{
  _id, _type, firstName, lastName, email, status, payment,
  "event": select(
    _type == "campRegistration" => season->{
      "label": "Tábor " + string(year) + select(defined(theme) => " „" + theme + "“", ""),
      "price": pricing.price,
      startDate, endDate, place
    },
    _type == "adultRegistration" => event->{ "label": title, "price": price, startDate, endDate, place }
  )
}`

const SETTINGS_QUERY = `*[_id == "siteSettings"][0]{
  title, logo, contact, confirmationEmail, waitlistEmail, paymentReceivedEmail, paymentReminder,
  "bankAccount": organization.bankAccount
}`

// Výchozí texty pro případ, že je ve Studiu někdo smaže
const fallback: Record<RegistrationEmailKind | 'waitlist', { subject: string; body: string }> = {
  confirmation: {
    subject: 'Přihláška přijata: {akce}',
    body: 'Dobrý den,\n\nděkujeme za přihlášku na {akce} pro {jmeno}. Prosíme o úhradu na účet níže.\n\n{podpis}',
  },
  waitlist: {
    subject: 'Jste mezi náhradníky: {akce}',
    body: 'Dobrý den,\n\nděkujeme za přihlášku na {akce} pro {jmeno}. Kapacita je už naplněná, zařadili jsme ji mezi náhradníky. Zatím prosím nic neplaťte, ozveme se, jakmile se uvolní místo.\n\n{podpis}',
  },
  reminder: {
    subject: 'Připomínka platby: {akce}',
    body: 'Dobrý den,\n\npřipomínáme platbu za přihlášku na {akce} pro {jmeno}.\n\n{podpis}',
  },
  received: {
    subject: 'Platba přijata: {akce}',
    body: 'Dobrý den,\n\npřijali jsme platbu {zaplaceno} Kč za přihlášku na {akce} pro {jmeno}. Děkujeme!\n\n{podpis}',
  },
}

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)

/** Je odesílání e-mailů nastavené? (Bez klíče se e-maily jen přeskočí.) */
export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)

/**
 * Odešle e-mail k přihlášce (potvrzení, připomínku nebo potvrzení platby) a zapíše do přihlášky,
 * kdy byl odeslán. Data si vždy načte znovu ze Sanity – volající posílá jen ID přihlášky.
 */
export async function sendRegistrationEmail(kind: RegistrationEmailKind, registrationId: string) {
  if (!emailConfigured()) return { ok: false as const, error: 'Odesílání e-mailů není nastavené (chybí RESEND_API_KEY nebo EMAIL_FROM).' }

  const [registration, settings] = await Promise.all([
    writeClient.fetch<RegistrationData | null>(REGISTRATION_QUERY, { id: registrationId }),
    writeClient.fetch<SettingsData | null>(SETTINGS_QUERY),
  ])
  if (!registration?.email) return { ok: false as const, error: 'Přihláška nemá e-mail.' }
  if (!['campRegistration', 'adultRegistration'].includes(registration._type)) return { ok: false as const, error: 'Neznámý typ přihlášky.' }

  const due = registration.payment?.amountDue ?? registration.event?.price ?? 0
  const paid = registration.payment?.amountPaid ?? 0
  const remaining = Math.max(due - paid, 0)
  const account = settings?.bankAccount ?? ''
  const name = `${registration.firstName ?? ''} ${registration.lastName ?? ''}`.trim()
  const eventLabel = registration.event?.label ?? ''
  const vs = registration.payment?.variableSymbol ?? ''

  const values = {
    jmeno: name,
    akce: eventLabel,
    termin: formatDateRange(registration.event?.startDate, registration.event?.endDate),
    misto: registration.event?.place ?? '',
    castka: remaining.toLocaleString('cs-CZ'),
    zaplaceno: paid.toLocaleString('cs-CZ'),
    ucet: account,
    vs,
    podpis: settings?.contact?.person ?? settings?.title ?? '',
  }

  // Náhradník dostane po přihlášení vlastní text a zatím nic neplatí
  const waitlisted = registration.status === 'waitlist'
  const template = kind === 'confirmation' && waitlisted ? 'waitlist' : kind

  const texts = {
    confirmation: settings?.confirmationEmail,
    waitlist: settings?.waitlistEmail,
    reminder: settings?.paymentReminder,
    received: settings?.paymentReceivedEmail,
  }[template]
  const subject = fill(texts?.subject || fallback[template].subject, values)
  const body = fill(texts?.body || fallback[template].body, values)

  // Platební údaje + QR kód jen tam, kde se ještě má platit
  const showPayment = kind !== 'received' && !waitlisted && remaining > 0 && account
  const payload = showPayment
    ? spdPayload({ account, amount: remaining, variableSymbol: vs, message: `${eventLabel.split(' „')[0]} ${name}` })
    : null
  const qr = payload ? await qrPng(payload) : null

  // K potvrzení a připomínce táborové přihlášky se přikládá faktura
  const invoice =
    showPayment && registration._type === 'campRegistration'
      ? await invoicePdfFor(registrationId).catch((error) => {
          console.error(`Fakturu k ${registrationId} se nepodařilo vytvořit`, error)
          return null
        })
      : null

  const { html, text } = renderEmail({
    title: subject,
    body,
    payment: showPayment
      ? {
          amount: remaining,
          account,
          iban: czechAccountToIban(account),
          variableSymbol: vs || null,
          qrCid: qr ? 'qr-platba' : null,
          note: invoice ? 'Fakturu najdete v příloze.' : null,
        }
      : null,
    logoUrl: settings?.logo?.asset ? urlFor(settings.logo as never).width(128).height(128).url() : null,
    footer: [
      settings?.title ?? '',
      [settings?.contact?.phone, settings?.contact?.email].filter(Boolean).join(' · '),
    ].filter(Boolean),
  })

  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send(
    {
      from: process.env.EMAIL_FROM!,
      to: registration.email,
      replyTo: settings?.contact?.email,
      subject,
      html,
      text,
      attachments: (qr || invoice) ? [
        ...(qr ? [{ filename: 'qr-platba.png', content: qr, contentId: 'qr-platba' }] : []),
        ...(invoice ? [{ filename: invoice.fileName, content: Buffer.from(invoice.pdf), contentType: 'application/pdf' }] : []),
      ] : undefined,
    },
    // Potvrzení se nikdy nepošle dvakrát; připomínky nejvýš jednou za minutu
    {
      idempotencyKey:
        kind === 'reminder' ? `reminder-${registrationId}-${Math.floor(Date.now() / 60_000)}` : `${kind}-${registrationId}`,
    },
  )
  if (error) {
    console.error(`E-mail (${kind}) pro ${registrationId} se nepodařilo odeslat`, error)
    return { ok: false as const, error: error.message }
  }

  const now = new Date().toISOString()
  const patch = writeClient.patch(registrationId).setIfMissing({ payment: { _type: 'payment', status: 'unpaid' } })
  if (kind === 'confirmation') patch.set({ 'payment.confirmationSentAt': now })
  if (kind === 'received') patch.set({ 'payment.receiptSentAt': now })
  if (kind === 'reminder') patch.setIfMissing({ 'payment.reminderCount': 0 }).inc({ 'payment.reminderCount': 1 }).set({ 'payment.lastReminderAt': now })
  await patch.commit()

  return { ok: true as const }
}
