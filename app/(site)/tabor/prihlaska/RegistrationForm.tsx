'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, type ReactNode } from 'react'

import { buttonStyles } from '@/components/SmartLink'
import { grades, insurers, relations } from '@/sanity/schemaTypes/constants'

import { submitCampRegistration, type RegistrationState } from './actions'

type Props = {
  childQuestion: string | null
  gdprText: string | null
  successTitle: string | null
  successText: string | null
  bankAccount: string | null
}

const initialState: RegistrationState = { status: 'idle' }

export function RegistrationForm(props: Props) {
  const [state, formAction, pending] = useActionState(submitCampRegistration, initialState)
  const startedAt = useRef<HTMLInputElement>(null)
  const loadedAt = useRef(0)
  const top = useRef<HTMLDivElement>(null)

  // Čas prvního načtení formuláře pro ochranu proti robotům. Nastavuje se i po
  // znovuvytvoření formuláře (po chybě), jako defaultValue, aby přežil reset.
  useEffect(() => {
    if (!loadedAt.current) loadedAt.current = Date.now()
    if (startedAt.current) startedAt.current.defaultValue = String(loadedAt.current)
  }, [state])

  // Po odeslání nebo chybě posunout na začátek, ať je vidět výsledek
  useEffect(() => {
    if (state.status !== 'idle') top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [state])

  if (state.status === 'success') {
    return (
      <div ref={top} className="scroll-mt-28 rounded-[2rem] bg-olive-700 p-8 text-sand-50 sm:p-12">
        <h2 className="text-3xl font-medium sm:text-4xl">{props.successTitle}</h2>
        {props.successText && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-sand-100">{props.successText}</p>}
        {state.waitlist && (
          <p className="mt-4 max-w-2xl rounded-2xl bg-sand-50/10 p-4 text-sand-100">
            Kapacita tábora je už naplněná, přihlášku <strong>{state.name}</strong> jsme proto zařadili mezi náhradníky.
            Ozveme se, jakmile se uvolní místo. Zatím prosím neplaťte.
          </p>
        )}
        {!state.waitlist && (
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-stretch">
            <dl className="grid flex-1 gap-px overflow-hidden rounded-3xl bg-sand-50/20 sm:grid-cols-2">
              <PaymentFact label="Částka" value={state.amount ? `${state.amount.toLocaleString('cs-CZ')} Kč` : 'dle domluvy'} />
              <PaymentFact label="Variabilní symbol" value={state.variableSymbol} />
              <PaymentFact label="Číslo účtu" value={props.bankAccount ?? '–'} />
              {state.iban && <PaymentFact label="IBAN" value={state.iban.replace(/(.{4})/g, '$1 ').trim()} small />}
            </dl>
            {state.qr && (
              <figure className="flex shrink-0 flex-col items-center justify-center gap-2 rounded-3xl bg-sand-50 p-4 text-olive-900">
                {/* SVG s QR kódem generuje náš server (knihovna qrcode), ne uživatel */}
                <div className="size-44 [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: state.qr }} />
                <figcaption className="text-sm font-semibold">Naskenujte v mobilním bankovnictví</figcaption>
              </figure>
            )}
          </div>
        )}
        {state.emailSent && (
          <p className="mt-6 text-sand-200">Platební údaje jsme vám poslali i e-mailem.</p>
        )}
      </div>
    )
  }

  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : {}
  const field = (name: string) => ({ name, id: name, defaultValue: values[name] ?? '', 'aria-invalid': !!errors[name] || undefined })

  return (
    <div ref={top} className="scroll-mt-28">
      {state.status === 'error' && (
        <p role="alert" className="mb-6 rounded-2xl border border-ochre-500/40 bg-ochre-100 p-4 font-semibold text-ochre-700">
          {state.message}
        </p>
      )}

      {/* key: po chybě se pole znovu naplní odeslanými hodnotami */}
      <form action={formAction} noValidate className="space-y-6" key={state.status === 'error' ? JSON.stringify(values) : 'new'}>
        <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
        {/* Past na roboty – člověk pole nevidí */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Web <input type="text" name="web" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <Section title="Táborník">
          <Field label="Jméno" error={errors.firstName} required>
            <input {...field('firstName')} autoComplete="given-name" className={input} />
          </Field>
          <Field label="Příjmení" error={errors.lastName} required>
            <input {...field('lastName')} autoComplete="family-name" className={input} />
          </Field>
          <Field label="Datum narození" error={errors.birthDate} required>
            <input {...field('birthDate')} type="date" className={input} />
          </Field>
          <Field label="Rodné číslo" hint="Potřebujeme ho při jednání se zdravotní pojišťovnou." error={errors.birthNumber} required>
            <input {...field('birthNumber')} inputMode="numeric" placeholder="123456/7890" className={input} />
          </Field>
          <Field label="Zdravotní pojišťovna" error={errors.insurance} required>
            <select {...field('insurance')} className={input}>
              <option value="">Vyberte…</option>
              {insurers.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Třída" error={errors.grade} required>
            <select {...field('grade')} className={input}>
              <option value="">Vyberte…</option>
              {grades.map((grade) => (
                <option key={grade}>{grade}</option>
              ))}
            </select>
          </Field>
          <Field label="Název školy" error={errors.school} required wide>
            <input {...field('school')} className={input} />
          </Field>
          <Field label="Zdravotní omezení, alergie, léky" hint="Cokoliv, o čem by vedoucí a zdravotnice měli vědět." wide>
            <textarea {...field('healthNotes')} rows={3} className={input} />
          </Field>
        </Section>

        <Section title="Zákonný zástupce">
          <Field label="Jméno" error={errors.guardianFirstName} required>
            <input {...field('guardianFirstName')} autoComplete="given-name" className={input} />
          </Field>
          <Field label="Příjmení" error={errors.guardianLastName} required>
            <input {...field('guardianLastName')} autoComplete="family-name" className={input} />
          </Field>
          <Field label="Vztah k dítěti" error={errors.guardianRelation} required>
            <select {...field('guardianRelation')} className={input}>
              <option value="">Vyberte…</option>
              {relations.map((relation) => (
                <option key={relation}>{relation}</option>
              ))}
            </select>
          </Field>
          <Field label="Telefon" error={errors.phone} required>
            <input {...field('phone')} type="tel" autoComplete="tel" className={input} />
          </Field>
          <Field label="E-mail" error={errors.email} required wide>
            <input {...field('email')} type="email" autoComplete="email" className={input} />
          </Field>
        </Section>

        <Section title="Fakturační údaje">
          <p className="text-ink-soft sm:col-span-2">
            Na tyto údaje vystavíme fakturu. Pokud vám tábor proplácí zaměstnavatel, vyplňte údaje firmy včetně IČO.
          </p>
          <Field label="Jméno a příjmení / název firmy" error={errors.billingName} required wide>
            <input {...field('billingName')} autoComplete="name" className={input} />
          </Field>
          <Field label="Ulice a číslo popisné" error={errors.billingStreet} required wide>
            <input {...field('billingStreet')} autoComplete="address-line1" className={input} />
          </Field>
          <Field label="Obec" error={errors.billingCity} required>
            <input {...field('billingCity')} autoComplete="address-level2" className={input} />
          </Field>
          <Field label="PSČ" error={errors.billingZip} required>
            <input {...field('billingZip')} autoComplete="postal-code" inputMode="numeric" placeholder="123 45" className={input} />
          </Field>
          <Field label="IČO" hint="Jen pokud fakturujeme firmě." error={errors.billingIco}>
            <input {...field('billingIco')} inputMode="numeric" className={input} />
          </Field>
          <Field label="DIČ" hint="Jen u firmy, která je plátcem DPH." error={errors.billingDic}>
            <input {...field('billingDic')} placeholder="CZ12345678" className={input} />
          </Field>
        </Section>

        <Section title="Doplňující údaje">
          <Checkbox name="insuranceConfirmation" defaultChecked={values.insuranceConfirmation === 'on'}>
            Na konci tábora chci potvrzení o účasti pro zdravotní pojišťovnu
          </Checkbox>
          <Field label="Poznámka pro vedoucí" wide>
            <textarea {...field('note')} rows={3} className={input} />
          </Field>
          {props.childQuestion && (
            <Field label={props.childQuestion} hint="Odpovídá táborník 🙂" wide>
              <textarea {...field('childAnswer')} rows={3} className={input} />
            </Field>
          )}
        </Section>

        <Section title="Souhlasy">
          <Checkbox name="consentRules" error={errors.consentRules} defaultChecked={values.consentRules === 'on'}>
            Souhlasím s{' '}
            <Link href="/tabor/taborovy-rad" target="_blank" className="font-semibold underline underline-offset-4">
              táborovým řádem
            </Link>
          </Checkbox>
          <Checkbox name="consentCancellation" error={errors.consentCancellation} defaultChecked={values.consentCancellation === 'on'}>
            Souhlasím se{' '}
            <Link href="/tabor/storno-podminky" target="_blank" className="font-semibold underline underline-offset-4">
              storno podmínkami
            </Link>
          </Checkbox>
          <Checkbox name="consentGdpr" error={errors.consentGdpr} defaultChecked={values.consentGdpr === 'on'}>
            {props.gdprText ?? 'Souhlasím se zpracováním osobních údajů pro účely organizace tábora.'}
          </Checkbox>
        </Section>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className={`${buttonStyles.primary} px-8 py-4 text-lg disabled:opacity-60`}>
            {pending ? 'Odesílám…' : 'Odeslat přihlášku'}
          </button>
          <p className="text-sm text-ink-soft">Pole označená * jsou povinná.</p>
        </div>
      </form>
    </div>
  )
}

const input =
  'w-full rounded-xl border border-sand-300 bg-sand-50 px-4 py-3 text-ink transition placeholder:text-ink-soft/50 focus:border-olive-600 focus:ring-3 focus:ring-olive-200 focus:outline-none aria-[invalid]:border-ochre-600 aria-[invalid]:bg-ochre-100/40'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[2rem] bg-sand-100 p-6 sm:p-8">
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden className="mb-6 text-2xl font-medium text-olive-900">
        {title}
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

function Field({
  label,
  hint,
  error,
  required,
  wide,
  children,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  wide?: boolean
  children: ReactNode
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="font-semibold text-olive-900">
        {label}
        {required && <span className="text-ochre-600"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="text-sm font-semibold text-ochre-700">{error}</span>
      ) : (
        hint && <span className="text-sm text-ink-soft">{hint}</span>
      )}
    </label>
  )
}

function Checkbox({
  name,
  error,
  defaultChecked,
  children,
}: {
  name: string
  error?: string
  defaultChecked?: boolean
  children: ReactNode
}) {
  return (
    <div className="sm:col-span-2">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          aria-invalid={!!error || undefined}
          className="mt-1 size-5 shrink-0 accent-olive-700"
        />
        <span className="text-ink">{children}</span>
      </label>
      {error && <p className="mt-1 ml-8 text-sm font-semibold text-ochre-700">{error}</p>}
    </div>
  )
}

function PaymentFact({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-olive-700 p-5">
      <dt className="text-sm text-sand-200">{label}</dt>
      <dd className={`mt-1 font-display text-sand-50 ${small ? 'text-lg break-all' : 'text-2xl'}`}>{value}</dd>
    </div>
  )
}
