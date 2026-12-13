'use server'

import { randomUUID } from 'node:crypto'

import { after } from 'next/server'

import { emailConfigured, sendRegistrationEmail } from '@/lib/email/registrationEmails'
import { invoiceDates } from '@/lib/invoice/invoice'
import { czechAccountToIban, qrSvg, spdPayload } from '@/lib/payments/qr'

import { writeClient } from '@/sanity/lib/writeClient'
import { grades, insurers, relations } from '@/sanity/schemaTypes/constants'

export type RegistrationState =
  | { status: 'idle' }
  | { status: 'error'; message: string; errors: Record<string, string>; values: Record<string, string> }
  | {
      status: 'success'
      name: string
      amount: number | null
      variableSymbol: string
      waitlist: boolean
      iban: string | null
      qr: string | null
      emailSent: boolean
    }

const OPEN_SEASON_QUERY = `*[_type == "campSeason" && registrationOpen == true] | order(year desc)[0]{
  _id, year, capacity, pricing,
  "bankAccount": *[_id == "siteSettings"][0].organization.bankAccount,
  "invoiceDueDays": *[_id == "siteSettings"][0].organization.invoiceDueDays,
  "taken": count(*[_type == "campRegistration" && season._ref == ^._id && status != "cancelled"])
}`

type OpenSeason = {
  _id: string
  year: number
  bankAccount: string | null
  invoiceDueDays: number | null
  capacity: number | null
  pricing: { price?: number; earlyPrice?: number; earlyPriceUntil?: string } | null
  taken: number
}

const text = (form: FormData, name: string, max = 200) => String(form.get(name) ?? '').trim().slice(0, max)

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(new Date())

function priceFor(season: OpenSeason) {
  const { price, earlyPrice, earlyPriceUntil } = season.pricing ?? {}
  if (earlyPrice && earlyPriceUntil && today() <= earlyPriceUntil) return earlyPrice
  return price ?? null
}

/** Variabilní symbol: poslední dvojčíslí roku + pořadové číslo přihlášky (např. 27001). */
async function nextVariableSymbol(season: OpenSeason) {
  const prefix = String(season.year).slice(-2)
  const used = new Set(
    await writeClient.fetch<string[]>(
      `*[_type == "campRegistration" && season._ref == $id && defined(payment.variableSymbol)].payment.variableSymbol`,
      { id: season._id },
    ),
  )
  let n = used.size + 1
  while (used.has(`${prefix}${String(n).padStart(3, '0')}`)) n++
  return `${prefix}${String(n).padStart(3, '0')}`
}

export async function submitCampRegistration(
  _previous: RegistrationState,
  form: FormData,
): Promise<RegistrationState> {
  const values: Record<string, string> = {}
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string' && !['web', 'startedAt'].includes(key)) values[key] = value
  }

  // Ochrana proti robotům: skryté pole musí zůstat prázdné a formulář nejde odeslat hned po načtení
  const startedAt = Number(form.get('startedAt'))
  if (text(form, 'web') || !startedAt || Date.now() - startedAt < 3000) {
    return { status: 'error', message: 'Přihlášku se nepodařilo odeslat. Zkuste to prosím znovu.', errors: {}, values }
  }

  const errors: Record<string, string> = {}
  const required = (name: string, message = 'Vyplňte prosím') => {
    if (!text(form, name)) errors[name] = message
  }

  required('firstName')
  required('lastName')
  required('birthDate')
  required('school')
  required('guardianFirstName')
  required('guardianLastName')
  required('address')

  const birthDate = text(form, 'birthDate', 10)
  if (birthDate && (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || birthDate >= today())) {
    errors.birthDate = 'Zkontrolujte datum narození'
  }
  const birthNumber = text(form, 'birthNumber', 11)
  if (birthNumber && !/^\d{6}\/?\d{3,4}$/.test(birthNumber)) errors.birthNumber = 'Ve tvaru 123456/7890'

  if (!insurers.some((item) => item.value === text(form, 'insurance'))) errors.insurance = 'Vyberte pojišťovnu'
  if (!grades.includes(text(form, 'grade'))) errors.grade = 'Vyberte třídu'
  if (!relations.includes(text(form, 'guardianRelation'))) errors.guardianRelation = 'Vyberte vztah k dítěti'

  const email = text(form, 'email')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Zadejte platný e-mail'
  const phone = text(form, 'phone', 30)
  if (phone.replace(/[^\d]/g, '').length < 9) errors.phone = 'Zadejte telefon (alespoň 9 číslic)'

  for (const consent of ['consentRules', 'consentCancellation', 'consentGdpr']) {
    if (form.get(consent) !== 'on') errors[consent] = 'Bez souhlasu nelze přihlášku odeslat'
  }

  if (Object.keys(errors).length) {
    return { status: 'error', message: 'Zkontrolujte prosím označená pole.', errors, values }
  }

  const season = await writeClient.fetch<OpenSeason | null>(OPEN_SEASON_QUERY)
  if (!season) {
    return { status: 'error', message: 'Přihlášky na tábor jsou momentálně uzavřené.', errors: {}, values }
  }

  const waitlist = Boolean(season.capacity && season.taken >= season.capacity)
  const amount = priceFor(season)
  const variableSymbol = await nextVariableSymbol(season)
  const firstName = text(form, 'firstName')
  const lastName = text(form, 'lastName')

  const registrationId = randomUUID()
  try {
    await writeClient.create({
      _id: registrationId,
      _type: 'campRegistration',
      season: { _type: 'reference', _ref: season._id },
      status: waitlist ? 'waitlist' : 'new',
      firstName,
      lastName,
      birthDate,
      birthNumber: birthNumber || undefined,
      insurance: text(form, 'insurance'),
      school: text(form, 'school'),
      grade: text(form, 'grade'),
      siblings: text(form, 'siblings') || undefined,
      healthNotes: text(form, 'healthNotes', 2000) || undefined,
      guardianFirstName: text(form, 'guardianFirstName'),
      guardianLastName: text(form, 'guardianLastName'),
      guardianRelation: text(form, 'guardianRelation'),
      email,
      phone,
      address: text(form, 'address', 500),
      invoice: text(form, 'invoice', 1000) || undefined,
      insuranceConfirmation: form.get('insuranceConfirmation') === 'on',
      note: text(form, 'note', 2000) || undefined,
      childAnswer: text(form, 'childAnswer', 2000) || undefined,
      consents: { rules: true, cancellation: true, gdpr: true },
      payment: {
        _type: 'payment',
        status: 'unpaid',
        amountDue: amount ?? undefined,
        amountPaid: 0,
        variableSymbol,
        reminderCount: 0,
        // Faktura (číslo = variabilní symbol) se vystavuje hned, náhradníkům až po posunutí
        ...(!waitlist && amount ? invoiceDates(season.invoiceDueDays) : {}),
      },
      submittedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Uložení přihlášky selhalo', error)
    return {
      status: 'error',
      message: 'Přihlášku se nepodařilo uložit. Zkuste to prosím za chvíli, nebo nás kontaktujte.',
      errors: {},
      values,
    }
  }

  // Potvrzovací e-mail s platebními údaji odejde až po odpovědi, rodič na něj nečeká
  const sendEmail = emailConfigured()
  if (sendEmail) {
    after(async () => {
      const result = await sendRegistrationEmail('confirmation', registrationId)
      if (!result.ok) console.error('Potvrzení přihlášky neodešlo:', result.error)
    })
  }

  // QR Platba pro obrazovku po odeslání (náhradníci zatím neplatí)
  const payload =
    !waitlist && amount && season.bankAccount
      ? spdPayload({ account: season.bankAccount, amount, variableSymbol, message: `Tabor ${season.year} ${firstName} ${lastName}` })
      : null

  return {
    status: 'success',
    name: `${firstName} ${lastName}`,
    amount,
    variableSymbol,
    waitlist,
    iban: season.bankAccount ? czechAccountToIban(season.bankAccount) : null,
    qr: payload ? await qrSvg(payload) : null,
    emailSent: sendEmail,
  }
}
