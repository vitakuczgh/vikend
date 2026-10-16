import { ClipboardIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { labelFor, paymentStatuses, registrationStatuses } from '../constants'

export const adultRegistration = defineType({
  name: 'adultRegistration',
  title: 'Přihláška na akci pro dospělé',
  type: 'document',
  icon: ClipboardIcon,
  groups: [
    { name: 'person', title: 'Účastník', default: true },
    { name: 'payment', title: 'Platba' },
  ],
  fields: [
    defineField({
      name: 'event',
      title: 'Akce',
      type: 'reference',
      to: [{ type: 'adultEvent' }],
      group: 'person',
      options: { disableNew: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Stav přihlášky',
      type: 'string',
      group: 'person',
      initialValue: 'new',
      options: { list: registrationStatuses, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'firstName', title: 'Jméno', type: 'string', group: 'person', validation: (rule) => rule.required() }),
    defineField({ name: 'lastName', title: 'Příjmení', type: 'string', group: 'person', validation: (rule) => rule.required() }),
    defineField({ name: 'email', title: 'E-mail', type: 'string', group: 'person', validation: (rule) => rule.required().email() }),
    defineField({ name: 'phone', title: 'Telefon', type: 'string', group: 'person' }),
    defineField({ name: 'birthDate', title: 'Datum narození', type: 'date', group: 'person' }),
    defineField({ name: 'note', title: 'Poznámka účastníka', type: 'text', rows: 3, group: 'person' }),
    defineField({ name: 'internalNote', title: 'Interní poznámka', type: 'text', rows: 3, group: 'person' }),
    defineField({ name: 'gdprConsent', title: 'Souhlas se zpracováním údajů', type: 'boolean', group: 'person', readOnly: true }),
    defineField({ name: 'submittedAt', title: 'Odesláno', type: 'datetime', group: 'person', readOnly: true }),

    defineField({ name: 'payment', title: 'Platba', type: 'payment', group: 'payment' }),
  ],
  orderings: [{ title: 'Nejnovější', name: 'submittedDesc', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: {
      firstName: 'firstName',
      lastName: 'lastName',
      event: 'event.title',
      payment: 'payment.status',
      status: 'status',
    },
    prepare: ({ firstName, lastName, event, payment, status }) => ({
      title: `${firstName ?? ''} ${lastName ?? ''}`.trim() || 'Nová přihláška',
      subtitle: [status === 'cancelled' ? 'Zrušená' : labelFor(paymentStatuses, payment ?? 'unpaid'), event]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
