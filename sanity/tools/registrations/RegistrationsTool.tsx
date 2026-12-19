import { CheckmarkIcon, ClipboardIcon, CreditCardIcon, DocumentPdfIcon, DocumentSheetIcon, EnvelopeIcon, SearchIcon } from '@sanity/icons'
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  Flex,
  Grid,
  Heading,
  Select,
  Spinner,
  Stack,
  Text,
  TextInput,
  Tooltip,
  useToast,
} from '@sanity/ui'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useClient } from 'sanity'
import { IntentLink } from 'sanity/router'

import { formatDateRange } from '../../../lib/format'
import { apiVersion } from '../../env'
import { insurers, labelFor, paymentStatuses, registrationStatuses } from '../../schemaTypes/constants'

// ---------- Data ----------

type Source = {
  _id: string
  _type: 'campSeason' | 'adultEvent'
  label: string
  price: number | null
  capacity: number | null
  startDate: string | null
  endDate: string | null
  place: string | null
}

type Registration = {
  _id: string
  _originalId?: string
  _type: string
  status: string | null
  name: string
  contactName: string | null
  email: string | null
  phone: string | null
  submittedAt: string | null
  payment: {
    status?: string
    amountDue?: number
    amountPaid?: number
    paidAt?: string
    variableSymbol?: string
    reminderCount?: number
    lastReminderAt?: string
  } | null
}

type Settings = {
  subject: string | null
  body: string | null
  bankAccount: string | null
  signature: string | null
}

const SOURCES_QUERY = `*[_type in ["campSeason", "adultEvent"]]{
  _id, _type,
  "label": select(
    _type == "campSeason" => "Tábor " + string(year) + select(defined(theme) => " „" + theme + "“", ""),
    title + select(defined(startDate) => " (" + startDate + ")", "")
  ),
  "sort": coalesce(string(year) + "-12-31", startDate, "0"),
  "price": coalesce(pricing.price, price),
  capacity, startDate, endDate, place
} | order(sort desc)`

const REGISTRATIONS_QUERY = `*[
  (_type == "campRegistration" && season._ref == $sourceId) ||
  (_type == "adultRegistration" && event._ref == $sourceId)
]{
  _id, _originalId, _type, status, email, phone, submittedAt, payment,
  "name": coalesce(firstName, "") + " " + coalesce(lastName, ""),
  "contactName": select(
    _type == "campRegistration" => coalesce(guardianFirstName, "") + " " + coalesce(guardianLastName, ""),
    null
  )
} | order(lower(name) asc)`

// Kompletní údaje pro export do tabulky
const EXPORT_QUERY = `*[
  (_type == "campRegistration" && season._ref == $sourceId) ||
  (_type == "adultRegistration" && event._ref == $sourceId)
] | order(lower(lastName) asc, lower(firstName) asc)`

type ExportRow = Record<string, unknown> & {
  _type: string
  payment?: Registration['payment'] & { paidAt?: string }
  billing?: { name?: string; street?: string; city?: string; zip?: string; ico?: string; dic?: string }
}

/** Buňka CSV: uvozovky, a ochrana proti vzorcům v Excelu (text z formuláře na webu). */
function csvCell(value: unknown) {
  let text = value === undefined || value === null ? '' : typeof value === 'boolean' ? (value ? 'ano' : 'ne') : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

const formatDateCz = (value: unknown) => {
  if (typeof value !== 'string' || !value) return ''
  const date = new Date(value)
  if (value.length > 10) return date.toLocaleString('cs-CZ')
  const [y, m, d] = value.split('-')
  return `${Number(d)}. ${Number(m)}. ${y}`
}

function exportColumns(type: string): [string, (row: ExportRow) => unknown][] {
  const common: [string, (row: ExportRow) => unknown][] = [
    ['Stav přihlášky', (row) => labelFor(registrationStatuses, String(row.status ?? '')) || row.status],
    ['Stav platby', (row) => labelFor(paymentStatuses, row.payment?.status ?? 'unpaid').replace(/^\W+\s*/, '')],
    ['K úhradě (Kč)', (row) => row.payment?.amountDue],
    ['Zaplaceno (Kč)', (row) => row.payment?.amountPaid ?? 0],
    ['Variabilní symbol', (row) => row.payment?.variableSymbol],
    ['Datum platby', (row) => formatDateCz(row.payment?.paidAt)],
  ]
  if (type === 'campRegistration') {
    return [
      ['Příjmení', (row) => row.lastName],
      ['Jméno', (row) => row.firstName],
      ['Datum narození', (row) => formatDateCz(row.birthDate)],
      ['Rodné číslo', (row) => row.birthNumber],
      ['Zdravotní pojišťovna', (row) => insurers.find((item) => item.value === row.insurance)?.title ?? row.insurance],
      ['Škola', (row) => row.school],
      ['Třída', (row) => row.grade],
      ['Zdravotní omezení, alergie, léky', (row) => row.healthNotes],
      ['Zákonný zástupce', (row) => [row.guardianFirstName, row.guardianLastName].filter(Boolean).join(' ')],
      ['Vztah k dítěti', (row) => row.guardianRelation],
      ['Telefon', (row) => row.phone],
      ['E-mail', (row) => row.email],
      ...common,
      ['Fakturace: jméno / firma', (row) => row.billing?.name],
      ['Fakturace: ulice', (row) => row.billing?.street],
      ['Fakturace: obec', (row) => row.billing?.city],
      ['Fakturace: PSČ', (row) => row.billing?.zip],
      ['Fakturace: IČO', (row) => row.billing?.ico],
      ['Fakturace: DIČ', (row) => row.billing?.dic],
      ['Potvrzení pro pojišťovnu', (row) => row.insuranceConfirmation],
      ['Poznámka od rodičů', (row) => row.note],
      ['Odpověď táborníka', (row) => row.childAnswer],
      ['Interní poznámka', (row) => row.internalNote],
      ['Odesláno', (row) => formatDateCz(row.submittedAt)],
    ]
  }
  return [
    ['Příjmení', (row) => row.lastName],
    ['Jméno', (row) => row.firstName],
    ['Datum narození', (row) => formatDateCz(row.birthDate)],
    ['Telefon', (row) => row.phone],
    ['E-mail', (row) => row.email],
    ...common,
    ['Poznámka účastníka', (row) => row.note],
    ['Interní poznámka', (row) => row.internalNote],
    ['Odesláno', (row) => formatDateCz(row.submittedAt)],
  ]
}

const SETTINGS_QUERY = `*[_id == "siteSettings"][0]{
  "subject": paymentReminder.subject,
  "body": paymentReminder.body,
  "bankAccount": organization.bankAccount,
  "signature": contact.person
}`

// ---------- Výpočty ----------

const czk = (value: number) => `${value.toLocaleString('cs-CZ')} Kč`

function amounts(registration: Registration, fallbackPrice: number | null) {
  const due = registration.payment?.amountDue ?? fallbackPrice ?? 0
  const paid = registration.payment?.amountPaid ?? (registration.payment?.status === 'paid' ? due : 0)
  return { due, paid, remaining: Math.max(due - paid, 0) }
}

const isCancelled = (registration: Registration) => registration.status === 'cancelled'
const isPaid = (registration: Registration) => registration.payment?.status === 'paid'
const isRefunded = (registration: Registration) => registration.payment?.status === 'refunded'

const paymentTone = {
  paid: 'positive',
  partial: 'caution',
  unpaid: 'critical',
  refunded: 'default',
} as const

function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
}

// ---------- Komponenta ----------

type Filter = 'all' | 'unpaid' | 'paid' | 'cancelled'

export function RegistrationsTool() {
  const baseClient = useClient({ apiVersion })
  const client = useMemo(() => baseClient.withConfig({ perspective: 'drafts' }), [baseClient])
  const toast = useToast()

  const [sources, setSources] = useState<Source[] | null>(null)
  const [sourceId, setSourceId] = useState<string>('')
  const [registrations, setRegistrations] = useState<Registration[] | null>(null)
  const [settings, setSettings] = useState<Settings | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmBulk, setConfirmBulk] = useState(false)

  /** Volání API webu s přihlašovacím tokenem Studia (web ověří, že jde o člena projektu). */
  async function callAdmin<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
    const token = baseClient.config().token
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    })
    return { status: response.status, data: (await response.json().catch(() => ({}))) as T }
  }

  const source = sources?.find((item) => item._id === sourceId) ?? null

  // Seznam ročníků a akcí + nastavení připomínky
  useEffect(() => {
    client.fetch<Source[]>(SOURCES_QUERY).then((list) => {
      setSources(list)
      setSourceId((current) => current || list[0]?._id || '')
    })
    client.fetch<Settings>(SETTINGS_QUERY).then(setSettings)
  }, [client])

  // Přihlášky vybrané akce, obnovují se živě při každé změně
  const load = useCallback(() => {
    if (!sourceId) return
    client.fetch<Registration[]>(REGISTRATIONS_QUERY, { sourceId }).then(setRegistrations)
  }, [client, sourceId])

  useEffect(() => {
    if (!sourceId) return
    load()
    let timer: ReturnType<typeof setTimeout> | undefined
    const subscription = client
      .listen(REGISTRATIONS_QUERY, { sourceId }, { visibility: 'query', includeResult: false })
      .subscribe(() => {
        clearTimeout(timer)
        timer = setTimeout(load, 400)
      })
    return () => {
      clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [client, sourceId, load])

  const active = useMemo(() => (registrations ?? []).filter((item) => !isCancelled(item)), [registrations])

  const stats = useMemo(() => {
    let expected = 0
    let received = 0
    for (const item of active) {
      if (isRefunded(item)) continue
      const { due, paid } = amounts(item, source?.price ?? null)
      expected += due
      received += paid
    }
    return {
      total: active.length,
      paid: active.filter(isPaid).length,
      unpaid: active.filter((item) => !isPaid(item) && !isRefunded(item)).length,
      cancelled: (registrations ?? []).length - active.length,
      expected,
      received,
    }
  }, [active, registrations, source])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (registrations ?? []).filter((item) => {
      if (filter === 'unpaid' && (isCancelled(item) || isPaid(item) || isRefunded(item))) return false
      if (filter === 'paid' && (isCancelled(item) || !isPaid(item))) return false
      if (filter === 'cancelled' && !isCancelled(item)) return false
      if (filter === 'all' && isCancelled(item)) return false
      if (!query) return true
      return [item.name, item.contactName, item.email, item.phone, item.payment?.variableSymbol]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    })
  }, [registrations, filter, search])

  const idOf = (item: Registration) => item._originalId ?? item._id

  async function markPaid(item: Registration) {
    const { due } = amounts(item, source?.price ?? null)
    setBusy(item._id)
    try {
      await client
        .patch(idOf(item))
        .setIfMissing({ payment: { _type: 'payment' } })
        .set({
          'payment.status': 'paid',
          'payment.amountDue': due,
          'payment.amountPaid': due,
          'payment.paidAt': new Date().toISOString().slice(0, 10),
        })
        .commit()
      toast.push({ status: 'success', title: `${item.name.trim()}: zaplaceno` })
    } catch (error) {
      toast.push({ status: 'error', title: 'Nepodařilo se uložit', description: String(error) })
    } finally {
      setBusy(null)
    }
  }

  type ReminderResult = { sent?: number; skipped?: number; failed?: { id: string; error: string }[]; error?: string }

  async function sendReminders(ids: string[]) {
    const { status, data } = await callAdmin<ReminderResult>('/api/admin/reminders', { ids })
    if (status === 503) return 'not-configured' as const
    if (status !== 200) {
      toast.push({ status: 'error', title: 'Připomínky se nepodařilo odeslat', description: data.error })
      return 'error' as const
    }
    const failed = data.failed?.length ?? 0
    toast.push({
      status: failed ? 'warning' : 'success',
      title: `Odesláno připomínek: ${data.sent ?? 0}`,
      description:
        [failed && `Nepovedlo se: ${failed}`, data.skipped && `Přeskočeno (zaplaceno/bez e-mailu): ${data.skipped}`]
          .filter(Boolean)
          .join(' · ') || undefined,
    })
    return 'ok' as const
  }

  /** Stáhne fakturu k přihlášce (vytváří ji web, číslo = variabilní symbol). */
  async function downloadInvoice(item: Registration) {
    setBusy(`invoice-${item._id}`)
    try {
      const token = baseClient.config().token
      const response = await fetch('/api/admin/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ id: idOf(item) }),
      })
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string }
        toast.push({ status: 'error', title: 'Fakturu se nepodařilo stáhnout', description: data.error })
        return
      }
      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = `faktura-${item.payment?.variableSymbol ?? idOf(item)}.pdf`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    } catch {
      toast.push({ status: 'error', title: 'Fakturu se nepodařilo stáhnout' })
    } finally {
      setBusy(null)
    }
  }

  async function remind(item: Registration) {
    if (!item.email) return
    setBusy(`remind-${item._id}`)
    const result = await sendReminders([idOf(item)])
    setBusy(null)
    if (result !== 'not-configured') return
    // Záloha: dokud není nastavený Resend, otevře se e-mailový klient
    const { remaining } = amounts(item, source?.price ?? null)
    const values = {
      jmeno: item.name.trim(),
      akce: source?.label ?? '',
      termin: formatDateRange(source?.startDate, source?.endDate),
      misto: source?.place ?? '',
      castka: remaining.toLocaleString('cs-CZ'),
      ucet: settings?.bankAccount ?? '',
      vs: item.payment?.variableSymbol ?? '',
      podpis: settings?.signature ?? '',
    }
    const subject = fillTemplate(settings?.subject ?? 'Připomínka platby: {akce}', values)
    const body = fillTemplate(settings?.body ?? '', values)

    // Otevře e-mailového klienta s předvyplněnou zprávou
    window.open(
      `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      '_self',
    )

    await client
      .patch(idOf(item))
      .setIfMissing({ payment: { _type: 'payment', status: 'unpaid' } })
      .setIfMissing({ 'payment.reminderCount': 0 })
      .inc({ 'payment.reminderCount': 1 })
      .set({ 'payment.lastReminderAt': new Date().toISOString() })
      .commit()
      .catch(() => undefined)
  }

  type SyncResult = {
    new?: number
    matched?: number
    unmatched?: number
    markedPaid?: number
    receiptsSent?: number
    error?: string
  }

  async function syncPayments() {
    setBusy('sync')
    const { status, data } = await callAdmin<SyncResult>('/api/admin/payments', {})
    setBusy(null)
    if (status !== 200) {
      toast.push({
        status: status === 429 ? 'warning' : 'error',
        title: 'Kontrola plateb se nepovedla',
        description: data.error,
      })
      return
    }
    toast.push({
      status: data.unmatched ? 'warning' : 'success',
      title: data.new ? `Nových plateb: ${data.new}, spárováno ${data.matched}` : 'Žádné nové platby',
      description:
        [
          data.markedPaid && `Nově zaplaceno: ${data.markedPaid}`,
          data.receiptsSent && `Potvrzení odeslána: ${data.receiptsSent}`,
          data.unmatched && `Nespárované (viz Platby z banky): ${data.unmatched}`,
        ]
          .filter(Boolean)
          .join(' · ') || undefined,
    })
  }

  const unpaidActive = active.filter((item) => !isPaid(item) && !isRefunded(item) && item.status !== 'waitlist' && item.email)

  async function remindAllUnpaid() {
    setConfirmBulk(false)
    setBusy('bulk')
    const result = await sendReminders(unpaidActive.map(idOf))
    setBusy(null)
    if (result === 'not-configured') {
      toast.push({
        status: 'warning',
        title: 'Hromadné připomínky půjdou, až bude nastavené odesílání e-mailů (Resend).',
      })
    }
  }

  /** Stáhne všechny přihlášky vybrané akce jako tabulku (CSV, otevře se v Excelu). */
  async function exportTable() {
    if (!source) return
    setBusy('export')
    try {
      const rows = await client.fetch<ExportRow[]>(EXPORT_QUERY, { sourceId })
      const columns = exportColumns(source._type === 'campSeason' ? 'campRegistration' : 'adultRegistration')
      // Středník a BOM, aby český Excel správně rozdělil sloupce a zobrazil diakritiku
      const csv =
        '\uFEFF' +
        [columns.map(([title]) => csvCell(title)).join(';'), ...rows.map((row) => columns.map(([, get]) => csvCell(get(row))).join(';'))].join(
          '\r\n',
        )
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `prihlasky-${source.label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      toast.push({ status: 'success', title: `Staženo ${rows.length} přihlášek` })
    } catch {
      toast.push({ status: 'error', title: 'Tabulku se nepodařilo stáhnout' })
    } finally {
      setBusy(null)
    }
  }

  async function copyUnpaidEmails() {
    const emails = [
      ...new Set(
        active
          .filter((item) => !isPaid(item) && !isRefunded(item))
          .map((item) => item.email)
          .filter(Boolean),
      ),
    ]
    await navigator.clipboard.writeText(emails.join(', '))
    toast.push({ status: 'success', title: `Zkopírováno ${emails.length} e-mailů` })
  }

  if (!sources) {
    return (
      <Flex align="center" justify="center" height="fill" padding={6}>
        <Spinner muted />
      </Flex>
    )
  }

  return (
    <Box padding={[3, 4, 5]} style={{ overflowY: 'auto', height: '100%' }}>
      <Container width={5}>
        <Stack space={5}>
          <Flex gap={3} wrap="wrap" align="flex-end" justify="space-between">
            <Stack space={3}>
              <Heading as="h1" size={2}>
                Přehled přihlášek
              </Heading>
              <Text muted size={1}>
                Stav plateb se ukládá přímo do přihlášek. Seznam se obnovuje sám.
              </Text>
            </Stack>
            <Flex gap={2} wrap="wrap" align="center">
              <Tooltip
                content={
                  <Box padding={2}>
                    <Text size={1}>
                      Stáhne příchozí platby z Fio banky a spáruje je podle VS. Běží i automaticky každé ráno.
                    </Text>
                  </Box>
                }
                portal
              >
                <Button
                  icon={CreditCardIcon}
                  mode="ghost"
                  text="Zkontrolovat platby v bance"
                  loading={busy === 'sync'}
                  onClick={syncPayments}
                />
              </Tooltip>
              <Box style={{ minWidth: 280 }}>
                <Select
                  value={sourceId}
                  onChange={(event) => {
                    setRegistrations(null)
                    setSourceId(event.currentTarget.value)
                  }}
                >
                  {sources.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item._type === 'adultEvent' ? 'Dospělí: ' : ''}
                      {item.label}
                    </option>
                  ))}
                </Select>
              </Box>
            </Flex>
          </Flex>

          <Grid columns={[2, 2, 4]} gap={3}>
            <Stat
              label="Přihlášky"
              value={source?.capacity ? `${stats.total} / ${source.capacity}` : String(stats.total)}
              note={stats.cancelled ? `+ ${stats.cancelled} zrušených` : undefined}
            />
            <Stat label="Zaplaceno" value={`${stats.paid}`} tone="positive" />
            <Stat label="Nezaplaceno" value={`${stats.unpaid}`} tone={stats.unpaid ? 'critical' : 'default'} />
            <Stat
              label="Vybráno"
              value={czk(stats.received)}
              note={stats.expected ? `z ${czk(stats.expected)}` : undefined}
            />
          </Grid>

          <Flex gap={2} wrap="wrap" align="center">
            {(
              [
                ['all', 'Aktivní'],
                ['unpaid', `Nezaplacené (${stats.unpaid})`],
                ['paid', `Zaplacené (${stats.paid})`],
                ['cancelled', 'Zrušené'],
              ] as [Filter, string][]
            ).map(([value, title]) => (
              <Button
                key={value}
                mode={filter === value ? 'default' : 'ghost'}
                tone={filter === value ? 'primary' : 'default'}
                text={title}
                onClick={() => setFilter(value)}
              />
            ))}
            <Box flex={1} style={{ minWidth: 200 }}>
              <TextInput
                icon={SearchIcon}
                placeholder="Hledat jméno, e-mail, telefon, VS…"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
              />
            </Box>
            <Button
              icon={DocumentSheetIcon}
              mode="ghost"
              text="Stáhnout tabulku"
              disabled={!registrations?.length}
              loading={busy === 'export'}
              onClick={exportTable}
            />
            <Button
              icon={ClipboardIcon}
              mode="ghost"
              text="E-maily nezaplacených"
              disabled={!stats.unpaid}
              onClick={copyUnpaidEmails}
            />
            <Button
              icon={EnvelopeIcon}
              tone="caution"
              text={`Připomenout všem nezaplaceným (${unpaidActive.length})`}
              disabled={!unpaidActive.length}
              loading={busy === 'bulk'}
              onClick={() => setConfirmBulk(true)}
            />
          </Flex>

          <Card radius={3} border overflow="auto">
            {!registrations ? (
              <Flex justify="center" padding={5}>
                <Spinner muted />
              </Flex>
            ) : visible.length === 0 ? (
              <Box padding={5}>
                <Text align="center" muted>
                  {registrations.length ? 'Nic neodpovídá filtru.' : 'Zatím žádné přihlášky.'}
                </Text>
              </Box>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
                <thead>
                  <tr>
                    {['Přihlášený', 'Kontakt', 'Částka', 'Platba', 'Připomínka', ''].map((title) => (
                      <th key={title} style={cell(true)}>
                        <Text size={1} weight="semibold" muted>
                          {title}
                        </Text>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const { due, paid, remaining } = amounts(item, source?.price ?? null)
                    const status = item.payment?.status ?? 'unpaid'
                    return (
                      <tr key={item._id}>
                        <td style={cell()}>
                          <Stack space={2}>
                            <IntentLink
                              intent="edit"
                              params={{ id: item._id, type: item._type }}
                              style={{ color: 'inherit' }}
                            >
                              <Text weight="semibold">{item.name.trim() || 'Bez jména'}</Text>
                            </IntentLink>
                            <Text size={1} muted>
                              {labelFor(registrationStatuses, item.status ?? 'new')}
                              {item.payment?.variableSymbol ? ` · VS ${item.payment.variableSymbol}` : ''}
                            </Text>
                          </Stack>
                        </td>
                        <td style={cell()}>
                          <Stack space={2}>
                            {item.contactName?.trim() && <Text size={1}>{item.contactName}</Text>}
                            {item.email && (
                              <Text size={1} muted>
                                {item.email}
                              </Text>
                            )}
                            {item.phone && (
                              <Text size={1} muted>
                                {item.phone}
                              </Text>
                            )}
                          </Stack>
                        </td>
                        <td style={cell()}>
                          <Stack space={2}>
                            <Text size={1}>{due ? czk(due) : '–'}</Text>
                            {paid > 0 && remaining > 0 && (
                              <Text size={1} muted>
                                zbývá {czk(remaining)}
                              </Text>
                            )}
                          </Stack>
                        </td>
                        <td style={cell()}>
                          <Stack space={2}>
                            <Badge tone={paymentTone[status as keyof typeof paymentTone] ?? 'default'} padding={2}>
                              {labelFor(paymentStatuses, status).replace(/^\S+\s/, '')}
                            </Badge>
                            {item.payment?.paidAt && (
                              <Text size={0} muted>
                                {new Date(item.payment.paidAt).toLocaleDateString('cs-CZ')}
                              </Text>
                            )}
                          </Stack>
                        </td>
                        <td style={cell()}>
                          <Text size={1} muted>
                            {item.payment?.lastReminderAt
                              ? `${new Date(item.payment.lastReminderAt).toLocaleDateString('cs-CZ')} (${item.payment.reminderCount ?? 1}×)`
                              : '–'}
                          </Text>
                        </td>
                        <td style={{ ...cell(), textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <Flex gap={2} justify="flex-end">
                          {item._type === 'campRegistration' && !isCancelled(item) && item.status !== 'waitlist' && (
                            <Button
                              icon={DocumentPdfIcon}
                              mode="ghost"
                              text="Faktura"
                              title="Stáhnout fakturu v PDF"
                              loading={busy === `invoice-${item._id}`}
                              onClick={() => downloadInvoice(item)}
                            />
                          )}
                          {!isPaid(item) && !isCancelled(item) && (
                            <>
                              <Tooltip
                                content={
                                  <Box padding={2}>
                                    <Text size={1}>Pošle e-mail s platebními údaji a QR kódem</Text>
                                  </Box>
                                }
                                portal
                              >
                                <Button
                                  icon={EnvelopeIcon}
                                  mode="ghost"
                                  text="Připomenout"
                                  disabled={!item.email}
                                  loading={busy === `remind-${item._id}`}
                                  onClick={() => remind(item)}
                                />
                              </Tooltip>
                              <Button
                                icon={CheckmarkIcon}
                                tone="positive"
                                text="Zaplaceno"
                                loading={busy === item._id}
                                onClick={() => markPaid(item)}
                              />
                            </>
                          )}
                          </Flex>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </Card>
        </Stack>
      </Container>
      {confirmBulk && (
        <Dialog
          id="confirm-bulk-reminder"
          header="Poslat připomínku všem nezaplaceným?"
          onClose={() => setConfirmBulk(false)}
          width={1}
          footer={
            <Flex gap={2} justify="flex-end" padding={3}>
              <Button mode="ghost" text="Zrušit" onClick={() => setConfirmBulk(false)} />
              <Button
                tone="caution"
                icon={EnvelopeIcon}
                text={`Odeslat ${unpaidActive.length} e-mailů`}
                onClick={remindAllUnpaid}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text>
              Každý dostane e-mail s částkou, variabilním symbolem a QR kódem ({source?.label}). Text připomínky
              upravíte v Nastavení webu → Přihlášky.
            </Text>
          </Box>
        </Dialog>
      )}
    </Box>
  )
}

function cell(header = false): React.CSSProperties {
  return {
    padding: '12px 14px',
    textAlign: 'left',
    verticalAlign: header ? 'bottom' : 'top',
    borderBottom: '1px solid var(--card-border-color)',
  }
}

function Stat({
  label,
  value,
  note,
  tone = 'default',
}: {
  label: string
  value: string
  note?: string
  tone?: 'default' | 'positive' | 'critical'
}) {
  return (
    <Card padding={4} radius={3} border tone={tone}>
      <Stack space={3}>
        <Text size={1} muted>
          {label}
        </Text>
        <Heading size={3} as="p">
          {value}
        </Heading>
        {note && (
          <Text size={1} muted>
            {note}
          </Text>
        )}
      </Stack>
    </Card>
  )
}
