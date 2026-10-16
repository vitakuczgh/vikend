import { CreditCardIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const bankPaymentStatuses = [
  { title: 'Spárováno', value: 'matched' },
  { title: 'Nespárováno', value: 'unmatched' },
  { title: 'Ignorovat', value: 'ignored' },
]

/** Příchozí platba stažená z Fio banky. Každý pohyb je uložen jen jednou (podle ID pohybu). */
export const bankPayment = defineType({
  name: 'bankPayment',
  title: 'Platba z banky',
  type: 'document',
  icon: CreditCardIcon,
  fields: [
    defineField({
      name: 'status',
      title: 'Stav',
      description: 'Nespárovanou platbu přiřaďte ručně vybráním přihlášky níže, pak stav změňte na „Spárováno“.',
      type: 'string',
      options: { list: bankPaymentStatuses, layout: 'radio', direction: 'horizontal' },
    }),
    defineField({
      name: 'registration',
      title: 'Přihláška',
      type: 'reference',
      weak: true,
      to: [{ type: 'campRegistration' }, { type: 'adultRegistration' }],
      options: { disableNew: true },
    }),
    defineField({ name: 'amount', title: 'Částka (Kč)', type: 'number', readOnly: true }),
    defineField({ name: 'date', title: 'Datum', type: 'date', readOnly: true }),
    defineField({ name: 'variableSymbol', title: 'Variabilní symbol', type: 'string', readOnly: true }),
    defineField({ name: 'sender', title: 'Odesílatel', type: 'string', readOnly: true }),
    defineField({ name: 'senderAccount', title: 'Účet odesílatele', type: 'string', readOnly: true }),
    defineField({ name: 'message', title: 'Zpráva pro příjemce', type: 'string', readOnly: true }),
    defineField({ name: 'transactionId', title: 'ID pohybu ve Fio', type: 'string', readOnly: true }),
    defineField({ name: 'note', title: 'Poznámka', type: 'text', rows: 2 }),
  ],
  orderings: [{ title: 'Nejnovější', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { amount: 'amount', date: 'date', sender: 'sender', vs: 'variableSymbol', status: 'status', name: 'registration.lastName' },
    prepare: ({ amount, date, sender, vs, status, name }) => ({
      title: `${status === 'matched' ? '✅' : status === 'ignored' ? '–' : '❓'} ${(amount ?? 0).toLocaleString('cs-CZ')} Kč · ${sender ?? 'neznámý odesílatel'}`,
      subtitle: [date && new Date(date).toLocaleDateString('cs-CZ'), vs && `VS ${vs}`, name].filter(Boolean).join(' · '),
    }),
  },
})
