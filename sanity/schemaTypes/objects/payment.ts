import { CreditCardIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { paymentStatuses } from '../constants'

export const payment = defineType({
  name: 'payment',
  title: 'Platba',
  type: 'object',
  icon: CreditCardIcon,
  fields: [
    defineField({
      name: 'status',
      title: 'Stav platby',
      type: 'string',
      initialValue: 'unpaid',
      options: { list: paymentStatuses, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'amountDue',
      title: 'Částka k úhradě (Kč)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'amountPaid',
      title: 'Zaplaceno (Kč)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({ name: 'paidAt', title: 'Datum platby', type: 'date' }),
    defineField({
      name: 'variableSymbol',
      title: 'Variabilní symbol',
      type: 'string',
      validation: (rule) => rule.regex(/^\d{1,10}$/, { name: 'číslice' }).error('Jen číslice, nejvýš 10'),
    }),
    defineField({ name: 'note', title: 'Poznámka k platbě', type: 'text', rows: 2 }),
    defineField({
      name: 'reminderCount',
      title: 'Počet odeslaných připomínek',
      type: 'number',
      readOnly: true,
      initialValue: 0,
    }),
    defineField({ name: 'lastReminderAt', title: 'Poslední připomínka', type: 'datetime', readOnly: true }),
    defineField({ name: 'confirmationSentAt', title: 'Potvrzení přihlášky odesláno', type: 'datetime', readOnly: true }),
    defineField({ name: 'receiptSentAt', title: 'Potvrzení platby odesláno', type: 'datetime', readOnly: true }),
    defineField({
      name: 'invoiceIssuedAt',
      title: 'Faktura vystavena',
      description: 'Číslo faktury je stejné jako variabilní symbol.',
      type: 'date',
      readOnly: true,
    }),
    defineField({ name: 'invoiceDueAt', title: 'Faktura splatná do', type: 'date', readOnly: true }),
  ],
})
