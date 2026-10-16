'use client'

import { useActionState, useEffect, useRef, type ReactNode } from 'react'

import { buttonStyles } from '@/components/SmartLink'
import { contactTopics } from '@/sanity/schemaTypes/constants'

import { sendContactMessage, type ContactState } from './actions'

// ?tema=… v adrese předvybere téma (odkazy „Mám zájem“ z Erasmu a akcí pro dospělé)
const topicFromQuery: Record<string, string> = { tabor: 'camp', erasmus: 'erasmus', dospeli: 'adults' }

const initialState: ContactState = { status: 'idle' }

export function ContactForm({ successText, gdprText }: { successText: string | null; gdprText: string | null }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState)
  const startedAt = useRef<HTMLInputElement>(null)
  const topic = useRef<HTMLSelectElement>(null)
  const loadedAt = useRef(0)

  useEffect(() => {
    if (!loadedAt.current) loadedAt.current = Date.now()
    if (startedAt.current) startedAt.current.defaultValue = String(loadedAt.current)
    const preset = topicFromQuery[new URLSearchParams(window.location.search).get('tema') ?? '']
    if (preset && topic.current && state.status === 'idle') topic.current.value = preset
  }, [state])

  if (state.status === 'success') {
    return (
      <p role="status" className="rounded-[2rem] bg-olive-700 p-8 text-lg text-sand-50">
        {successText}
      </p>
    )
  }

  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : {}
  const field = (name: string) => ({ name, id: `contact-${name}`, defaultValue: values[name] ?? '', 'aria-invalid': !!errors[name] || undefined })

  return (
    <form action={formAction} noValidate className="space-y-5" key={state.status === 'error' ? JSON.stringify(values) : 'new'}>
      {state.status === 'error' && (
        <p role="alert" className="rounded-2xl border border-ochre-500/40 bg-ochre-100 p-4 font-semibold text-ochre-700">
          {state.message}
        </p>
      )}
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Web <input type="text" name="web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Jméno" error={errors.name} required>
          <input {...field('name')} autoComplete="name" className={input} />
        </Field>
        <Field label="E-mail" error={errors.email} required>
          <input {...field('email')} type="email" autoComplete="email" className={input} />
        </Field>
        <Field label="Telefon">
          <input {...field('phone')} type="tel" autoComplete="tel" className={input} />
        </Field>
        <Field label="Téma">
          <select {...field('topic')} ref={topic} className={input}>
            {contactTopics.map((item) => (
              <option key={item.value} value={item.value}>
                {item.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Zpráva" error={errors.message} required wide>
          <textarea {...field('message')} rows={6} className={input} />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" name="consent" aria-invalid={!!errors.consent || undefined} className="mt-1 size-5 shrink-0 accent-olive-700" />
        <span>{gdprText ?? 'Souhlasím se zpracováním osobních údajů za účelem odpovědi na mou zprávu.'}</span>
      </label>
      {errors.consent && <p className="ml-8 text-sm font-semibold text-ochre-700">{errors.consent}</p>}

      <button type="submit" disabled={pending} className={`${buttonStyles.primary} px-8 py-4 text-lg disabled:opacity-60`}>
        {pending ? 'Odesílám…' : 'Odeslat zprávu'}
      </button>
    </form>
  )
}

const input =
  'w-full rounded-xl border border-sand-300 bg-sand-50 px-4 py-3 text-ink transition focus:border-olive-600 focus:ring-3 focus:ring-olive-200 focus:outline-none aria-[invalid]:border-ochre-600 aria-[invalid]:bg-ochre-100/40'

function Field({
  label,
  error,
  required,
  wide,
  children,
}: {
  label: string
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
      {error && <span className="text-sm font-semibold text-ochre-700">{error}</span>}
    </label>
  )
}
