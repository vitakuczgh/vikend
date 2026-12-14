import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'

import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, type PDFFont, type PDFPage, rgb } from 'pdf-lib'

import { formatDate, formatDateRange } from '@/lib/format'
import { czechAccountToIban, qrPng, spdPayload } from '@/lib/payments/qr'
import { writeClient } from '@/sanity/lib/writeClient'

// Faktura k přihlášce na tábor. Číslo faktury = variabilní symbol přihlášky (např. 27001),
// datum vystavení a splatnosti se uloží do přihlášky při prvním vystavení a dál se nemění.

const INVOICE_QUERY = `*[_id == $id && _type == "campRegistration"][0]{
  _id, status, firstName, lastName, guardianFirstName, guardianLastName, email, billing, payment,
  "season": season->{ year, theme, startDate, endDate, place },
  "settings": *[_id == "siteSettings"][0]{
    title, contact,
    "organization": organization{ name, ico, bankAccount, address, registry, invoiceDueDays }
  }
}`

export type InvoiceData = {
  _id: string
  status: string | null
  firstName: string | null
  lastName: string | null
  guardianFirstName: string | null
  guardianLastName: string | null
  email: string | null
  billing: { name?: string; street?: string; city?: string; zip?: string; ico?: string; dic?: string } | null
  payment: {
    amountDue?: number
    variableSymbol?: string
    invoiceIssuedAt?: string
    invoiceDueAt?: string
  } | null
  season: { year: number; theme?: string; startDate?: string; endDate?: string; place?: string } | null
  settings: {
    title?: string
    contact?: { person?: string; email?: string; phone?: string }
    organization?: {
      name?: string
      ico?: string
      bankAccount?: string
      address?: string
      registry?: string
      invoiceDueDays?: number
    }
  } | null
}

const pragueToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(new Date())

/** 'YYYY-MM-DD' + n dní */
export function addDays(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

/** Datum vystavení a splatnosti pro novou fakturu (splatnost podle nastavení, výchozí 5 dní). */
export function invoiceDates(dueDays: number | null | undefined) {
  const issued = pragueToday()
  return { invoiceIssuedAt: issued, invoiceDueAt: addDays(issued, dueDays && dueDays > 0 ? dueDays : 5) }
}

/** Fakturu lze vystavit jen k platné přihlášce s částkou a variabilním symbolem (ne náhradníkům). */
export function canInvoice(data: InvoiceData | null): data is InvoiceData {
  return Boolean(
    data &&
      !['waitlist', 'cancelled'].includes(data.status ?? '') &&
      (data.payment?.amountDue ?? 0) > 0 &&
      data.payment?.variableSymbol,
  )
}

/**
 * Načte přihlášku pro fakturu. Pokud ještě nemá datum vystavení (např. náhradník, který se posunul),
 * doplní ho teď, aby každé další stažení dalo stejnou fakturu.
 */
export async function loadInvoice(registrationId: string): Promise<InvoiceData | null> {
  const data = await writeClient.fetch<InvoiceData | null>(INVOICE_QUERY, { id: registrationId })
  if (!canInvoice(data)) return null
  if (!data.payment?.invoiceIssuedAt || !data.payment?.invoiceDueAt) {
    const dates = invoiceDates(data.settings?.organization?.invoiceDueDays)
    await writeClient
      .patch(registrationId)
      .setIfMissing({ 'payment.invoiceIssuedAt': dates.invoiceIssuedAt, 'payment.invoiceDueAt': dates.invoiceDueAt })
      .commit()
    data.payment = { ...data.payment, ...dates, ...stripEmpty(data.payment) }
  }
  return data
}

const stripEmpty = <T extends object>(value: T | null) =>
  Object.fromEntries(Object.entries(value ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '')) as Partial<T>

export const invoiceFileName = (data: InvoiceData) => `faktura-${data.payment?.variableSymbol}.pdf`

// ---------- PDF ----------

const A4 = { width: 595.28, height: 841.89 }
const MARGIN = 50
const ink = rgb(0.137, 0.165, 0.118)
const soft = rgb(0.337, 0.369, 0.298)
const olive = rgb(0.333, 0.38, 0.247)
const sand = rgb(0.933, 0.91, 0.851)

// Čísla v češtině používají úzkou nezlomitelnou mezeru, kterou font nemá
const money = (value: number) => `${value.toLocaleString('cs-CZ').replace(/[  ]/g, ' ')} Kč`
const plain = (value: string) => value.replace(/[  ]/g, ' ')

let fontCache: Promise<[Uint8Array, Uint8Array]> | null = null
function loadFonts() {
  const dir = path.join(process.cwd(), 'lib/invoice/fonts')
  fontCache ??= Promise.all([readFile(path.join(dir, 'Figtree-Regular.ttf')), readFile(path.join(dir, 'Figtree-Bold.ttf'))])
  return fontCache
}

/** Zalomí text do řádků podle šířky (respektuje i ruční konce řádků). */
function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = []
  for (const paragraph of plain(text).split(/\r?\n/)) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(next, size) > width && line) {
        lines.push(line)
        line = word
      } else line = next
    }
    lines.push(line)
  }
  return lines.filter((line, index, all) => line || (index > 0 && index < all.length - 1))
}

export async function renderInvoicePdf(data: InvoiceData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const [regularBytes, boldBytes] = await loadFonts()
  const regular = await pdf.embedFont(regularBytes, { subset: true })
  const bold = await pdf.embedFont(boldBytes, { subset: true })

  const org = data.settings?.organization ?? {}
  const vs = data.payment?.variableSymbol ?? ''
  const amount = data.payment?.amountDue ?? 0
  const child = `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim()
  const guardian = `${data.guardianFirstName ?? ''} ${data.guardianLastName ?? ''}`.trim()
  const season = data.season
  const eventLabel = season ? `Letní tábor ${season.year}${season.theme ? ` „${season.theme}“` : ''}` : 'Letní tábor'
  const account = org.bankAccount ?? ''
  const iban = account ? czechAccountToIban(account) : null

  pdf.setTitle(`Faktura ${vs}`)
  pdf.setAuthor(org.name ?? data.settings?.title ?? '')
  pdf.setLanguage('cs-CZ')

  const page = pdf.addPage([A4.width, A4.height])
  const contentWidth = A4.width - MARGIN * 2
  let y = A4.height - MARGIN

  const text = (p: PDFPage, value: string, x: number, top: number, size = 10, font = regular, color = ink) =>
    p.drawText(plain(value), { x, y: top - size, size, font, color })

  const block = (lines: string[], x: number, top: number, size = 10, font = regular, color = ink, leading = 1.4) => {
    lines.forEach((line, index) => text(page, line, x, top - index * size * leading, size, font, color))
    return top - lines.length * size * leading
  }

  // Hlavička
  text(page, 'Faktura', MARGIN, y, 26, bold, olive)
  const number = `č. ${vs}`
  text(page, number, A4.width - MARGIN - bold.widthOfTextAtSize(number, 16), y - 6, 16, bold)
  y -= 40
  page.drawLine({ start: { x: MARGIN, y }, end: { x: A4.width - MARGIN, y }, thickness: 1.5, color: olive })
  y -= 22

  // Dodavatel | Odběratel
  const colWidth = contentWidth / 2 - 12
  const rightX = MARGIN + contentWidth / 2 + 12
  text(page, 'Dodavatel', MARGIN, y, 9, bold, soft)
  text(page, 'Odběratel', rightX, y, 9, bold, soft)
  const top = y - 16

  const supplier = [
    ...wrap(org.name ?? data.settings?.title ?? '', bold, 11, colWidth).map((line) => ({ line, font: bold })),
    ...wrap(org.address ?? '', regular, 10, colWidth).map((line) => ({ line, font: regular })),
    ...(org.ico ? [{ line: `IČO: ${org.ico}`, font: regular }] : []),
    { line: 'Nejsme plátci DPH.', font: regular },
  ]
  let leftY = top
  for (const { line, font } of supplier) {
    text(page, line, MARGIN, leftY, font === bold ? 11 : 10, font)
    leftY -= 15
  }
  if (org.registry) leftY = block(wrap(org.registry, regular, 8, colWidth), MARGIN, leftY - 4, 8, regular, soft)

  // Odběratel: fakturační údaje z přihlášky (rodič, nebo firma s IČO)
  const billing = data.billing ?? {}
  const company = Boolean(billing.ico)
  const customerLines = [
    ...wrap(billing.name || guardian, regular, 10, colWidth),
    ...wrap(billing.street ?? '', regular, 10, colWidth),
    [billing.zip, billing.city].filter(Boolean).join(' '),
    ...(billing.ico ? [`IČO: ${billing.ico}`] : []),
    ...(billing.dic ? [`DIČ: ${billing.dic}`] : []),
  ].filter(Boolean)
  let rightY = top
  customerLines.forEach((line, index) => {
    text(page, line, rightX, rightY, index === 0 ? 11 : 10, index === 0 ? bold : regular)
    rightY -= 15
  })
  if (company && guardian) rightY = block([`Za zaměstnance: ${guardian}`], rightX, rightY - 4, 9, regular, soft)

  y = Math.min(leftY, rightY) - 18

  // Data a platební údaje
  const facts: [string, string][] = [
    ['Datum vystavení', formatDate(data.payment?.invoiceIssuedAt)],
    ['Datum splatnosti', formatDate(data.payment?.invoiceDueAt)],
    ['Forma úhrady', 'bankovním převodem'],
    ['Číslo účtu', account],
    ...(iban ? ([['IBAN', iban.replace(/(.{4})/g, '$1 ').trim()]] as [string, string][]) : []),
    ['Variabilní symbol', vs],
  ]
  const boxHeight = facts.length * 17 + 24
  page.drawRectangle({ x: MARGIN, y: y - boxHeight, width: contentWidth, height: boxHeight, color: sand })
  let factY = y - 14
  for (const [label, value] of facts) {
    text(page, label, MARGIN + 16, factY, 10, regular, soft)
    text(page, value, MARGIN + 140, factY, 10, label === 'Variabilní symbol' || label === 'Datum splatnosti' ? bold : regular)
    factY -= 17
  }

  // QR Platba vpravo v rámečku
  const payload = account
    ? spdPayload({ account, amount, variableSymbol: vs, message: `Tabor ${season?.year ?? ''} ${child}` })
    : null
  if (payload) {
    const qr = await pdf.embedPng(await qrPng(payload))
    const size = Math.min(boxHeight - 16, 112)
    const qrX = A4.width - MARGIN - size - 12
    page.drawImage(qr, { x: qrX, y: y - 8 - size, width: size, height: size })
    const caption = 'QR Platba'
    text(page, caption, qrX + (size - regular.widthOfTextAtSize(caption, 8)) / 2, y - 8 - size - 2, 8, regular, soft)
  }
  y -= boxHeight + 30

  // Položky
  text(page, 'Fakturujeme Vám', MARGIN, y, 9, bold, soft)
  const priceHeader = 'Cena'
  text(page, priceHeader, A4.width - MARGIN - bold.widthOfTextAtSize(priceHeader, 9), y, 9, bold, soft)
  y -= 16
  page.drawLine({ start: { x: MARGIN, y }, end: { x: A4.width - MARGIN, y }, thickness: 0.6, color: soft })
  y -= 10

  const description = [
    `${eventLabel}, pobyt dítěte na táboře`,
    [formatDateRange(season?.startDate, season?.endDate), season?.place].filter(Boolean).join(', '),
    `Táborník: ${child}`,
  ].filter(Boolean)
  const itemLines = description.flatMap((line) => wrap(line, regular, 10, contentWidth - 110))
  itemLines.forEach((line, index) => text(page, line, MARGIN, y - index * 15, index === 0 ? 11 : 10, index === 0 ? bold : regular))
  const price = money(amount)
  text(page, price, A4.width - MARGIN - regular.widthOfTextAtSize(price, 11), y, 11)
  y -= itemLines.length * 15 + 10
  page.drawLine({ start: { x: MARGIN, y }, end: { x: A4.width - MARGIN, y }, thickness: 0.6, color: soft })
  y -= 18

  // Celkem
  const totalLabel = 'Celkem k úhradě'
  const total = money(amount)
  const totalWidth = bold.widthOfTextAtSize(total, 16)
  text(page, total, A4.width - MARGIN - totalWidth, y, 16, bold, olive)
  text(page, totalLabel, A4.width - MARGIN - totalWidth - 16 - regular.widthOfTextAtSize(totalLabel, 11), y - 3, 11, regular, soft)
  y -= 34
  text(page, 'Dodavatel není plátcem DPH, částka je konečná.', MARGIN, y, 9, regular, soft)

  // Patička s kontaktem
  const contact = data.settings?.contact
  const footer = [contact?.person, contact?.phone, contact?.email].filter(Boolean).join('   ')
  if (footer) {
    page.drawLine({ start: { x: MARGIN, y: MARGIN + 22 }, end: { x: A4.width - MARGIN, y: MARGIN + 22 }, thickness: 0.6, color: sand })
    text(page, `Kontakt: ${footer}`, MARGIN, MARGIN + 12, 8.5, regular, soft)
  }

  return pdf.save()
}

/** Faktura k přihlášce jako PDF, nebo null, pokud ji k přihlášce nelze vystavit. */
export async function invoicePdfFor(registrationId: string) {
  const data = await loadInvoice(registrationId)
  if (!data) return null
  return { fileName: invoiceFileName(data), pdf: await renderInvoicePdf(data) }
}
