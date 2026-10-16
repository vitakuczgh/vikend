import { ClipboardIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { labelFor, paymentStatuses, registrationStatuses } from '../constants'

const insurers = [
  { title: '111 VZP', value: '111' },
  { title: '201 VOZP', value: '201' },
  { title: '205 ČPZP', value: '205' },
  { title: '207 OZP', value: '207' },
  { title: '209 ZP Škoda', value: '209' },
  { title: '211 ZP MV ČR', value: '211' },
  { title: '213 RBP', value: '213' },
]

const grades = ['1.', '2.', '3.', '4.', '5.', '6. / prima', '7. / sekunda', '8. / tercie', '9. / kvarta', 'střední škola']

const relations = ['Matka', 'Otec', 'Babička', 'Dědeček', 'Opatrovník', 'Jiný zákonný zástupce']

export const campRegistration = defineType({
  name: 'campRegistration',
  title: 'Přihláška na tábor',
  type: 'document',
  icon: ClipboardIcon,
  groups: [
    { name: 'child', title: 'Táborník', default: true },
    { name: 'guardian', title: 'Zákonný zástupce' },
    { name: 'payment', title: 'Platba' },
    { name: 'other', title: 'Ostatní' },
  ],
  fields: [
    defineField({
      name: 'season',
      title: 'Ročník',
      type: 'reference',
      to: [{ type: 'campSeason' }],
      group: 'child',
      options: { disableNew: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Stav přihlášky',
      type: 'string',
      group: 'child',
      initialValue: 'new',
      options: { list: registrationStatuses, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'firstName', title: 'Jméno', type: 'string', group: 'child', validation: (rule) => rule.required() }),
    defineField({ name: 'lastName', title: 'Příjmení', type: 'string', group: 'child', validation: (rule) => rule.required() }),
    defineField({ name: 'birthDate', title: 'Datum narození', type: 'date', group: 'child', validation: (rule) => rule.required() }),
    defineField({
      name: 'birthNumber',
      title: 'Rodné číslo',
      description: 'Potřeba při jednání se zdravotní pojišťovnou.',
      type: 'string',
      group: 'child',
    }),
    defineField({
      name: 'insurance',
      title: 'Zdravotní pojišťovna',
      type: 'string',
      group: 'child',
      options: { list: insurers },
    }),
    defineField({ name: 'school', title: 'Základní škola', type: 'string', group: 'child' }),
    defineField({ name: 'grade', title: 'Třída', type: 'string', group: 'child', options: { list: grades } }),
    defineField({
      name: 'siblings',
      title: 'Sourozenci na táboře',
      description: 'Za každého přihlášeného sourozence je sleva.',
      type: 'string',
      group: 'child',
    }),
    defineField({
      name: 'healthNotes',
      title: 'Zdravotní omezení, alergie, léky',
      type: 'text',
      rows: 3,
      group: 'child',
    }),

    defineField({ name: 'guardianFirstName', title: 'Jméno', type: 'string', group: 'guardian', validation: (rule) => rule.required() }),
    defineField({ name: 'guardianLastName', title: 'Příjmení', type: 'string', group: 'guardian', validation: (rule) => rule.required() }),
    defineField({ name: 'guardianRelation', title: 'Vztah k dítěti', type: 'string', group: 'guardian', options: { list: relations } }),
    defineField({
      name: 'email',
      title: 'E-mail',
      type: 'string',
      group: 'guardian',
      validation: (rule) => rule.required().email(),
    }),
    defineField({ name: 'phone', title: 'Telefon', type: 'string', group: 'guardian', validation: (rule) => rule.required() }),
    defineField({ name: 'address', title: 'Adresa', type: 'text', rows: 2, group: 'guardian' }),

    defineField({ name: 'payment', title: 'Platba', type: 'payment', group: 'payment' }),
    defineField({
      name: 'invoice',
      title: 'Faktura pro zaměstnavatele',
      description: 'Údaje firmy, pokud tábor proplácí jiná právnická osoba.',
      type: 'text',
      rows: 3,
      group: 'payment',
    }),
    defineField({
      name: 'insuranceConfirmation',
      title: 'Chce potvrzení pro pojišťovnu',
      type: 'boolean',
      group: 'payment',
      initialValue: false,
    }),

    defineField({ name: 'note', title: 'Poznámka od rodičů', type: 'text', rows: 3, group: 'other' }),
    defineField({ name: 'childAnswer', title: 'Odpověď táborníka na otázku z přihlášky', type: 'text', rows: 2, group: 'other' }),
    defineField({ name: 'internalNote', title: 'Interní poznámka vedoucích', type: 'text', rows: 3, group: 'other' }),
    defineField({
      name: 'consents',
      title: 'Souhlasy',
      type: 'object',
      group: 'other',
      readOnly: true,
      fields: [
        defineField({ name: 'rules', title: 'Táborový řád', type: 'boolean' }),
        defineField({ name: 'cancellation', title: 'Storno podmínky', type: 'boolean' }),
        defineField({ name: 'gdpr', title: 'Zpracování osobních údajů', type: 'boolean' }),
      ],
    }),
    defineField({ name: 'submittedAt', title: 'Odesláno', type: 'datetime', group: 'other', readOnly: true }),
  ],
  orderings: [
    { title: 'Nejnovější', name: 'submittedDesc', by: [{ field: 'submittedAt', direction: 'desc' }] },
    { title: 'Příjmení', name: 'lastNameAsc', by: [{ field: 'lastName', direction: 'asc' }] },
  ],
  preview: {
    select: {
      firstName: 'firstName',
      lastName: 'lastName',
      year: 'season.year',
      payment: 'payment.status',
      status: 'status',
    },
    prepare: ({ firstName, lastName, year, payment, status }) => ({
      title: `${firstName ?? ''} ${lastName ?? ''}`.trim() || 'Nová přihláška',
      subtitle: [
        status === 'cancelled' ? 'Zrušená' : labelFor(paymentStatuses, payment ?? 'unpaid'),
        year && `Tábor ${year}`,
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
