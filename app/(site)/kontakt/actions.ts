'use server'

import { randomUUID } from 'node:crypto'

import { writeClient } from '@/sanity/lib/writeClient'

export type ContactState =
  | { status: 'idle' }
  | { status: 'error'; message: string; errors: Record<string, string>; values: Record<string, string> }
  | { status: 'success' }

const topics = ['camp', 'erasmus', 'adults', 'other']

const text = (form: FormData, name: string, max = 200) => String(form.get(name) ?? '').trim().slice(0, max)

export async function sendContactMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: text(form, 'name'),
    email: text(form, 'email'),
    phone: text(form, 'phone', 30),
    topic: text(form, 'topic'),
    message: text(form, 'message', 5000),
  }

  // Ochrana proti robotům (stejně jako u přihlášky)
  const startedAt = Number(form.get('startedAt'))
  if (text(form, 'web') || !startedAt || Date.now() - startedAt < 3000) {
    return { status: 'error', message: 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu.', errors: {}, values }
  }

  const errors: Record<string, string> = {}
  if (!values.name) errors.name = 'Vyplňte prosím jméno'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'Zadejte platný e-mail'
  if (values.message.length < 5) errors.message = 'Napište nám prosím zprávu'
  if (form.get('consent') !== 'on') errors.consent = 'Bez souhlasu nemůžeme odpovědět'
  if (Object.keys(errors).length) {
    return { status: 'error', message: 'Zkontrolujte prosím označená pole.', errors, values }
  }

  try {
    await writeClient.create({
      _id: randomUUID(),
      _type: 'contactMessage',
      status: 'new',
      name: values.name,
      email: values.email,
      phone: values.phone || undefined,
      topic: topics.includes(values.topic) ? values.topic : 'other',
      message: values.message,
      submittedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Uložení zprávy selhalo', error)
    return { status: 'error', message: 'Zprávu se nepodařilo odeslat. Zkuste to prosím za chvíli.', errors: {}, values }
  }

  return { status: 'success' }
}
