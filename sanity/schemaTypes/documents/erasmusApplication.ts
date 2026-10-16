import { EnvelopeIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { labelFor } from '../constants'

export const applicationStatuses = [
  { title: 'Nová', value: 'new' },
  { title: 'Vybraný účastník', value: 'accepted' },
  { title: 'Náhradník', value: 'waitlist' },
  { title: 'Nevybraný', value: 'rejected' },
  { title: 'Odstoupil(a)', value: 'cancelled' },
]

export const erasmusApplication = defineType({
  name: 'erasmusApplication',
  title: 'Přihláška na Erasmus+',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: 'project',
      title: 'Výměna',
      type: 'reference',
      to: [{ type: 'erasmusProject' }],
      options: { disableNew: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Stav',
      type: 'string',
      initialValue: 'new',
      options: { list: applicationStatuses, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'firstName', title: 'Jméno', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'lastName', title: 'Příjmení', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'birthDate', title: 'Datum narození', type: 'date' }),
    defineField({ name: 'email', title: 'E-mail', type: 'string', validation: (rule) => rule.required().email() }),
    defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
    defineField({ name: 'city', title: 'Bydliště', type: 'string' }),
    defineField({
      name: 'englishLevel',
      title: 'Úroveň angličtiny',
      type: 'string',
      options: { list: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], layout: 'radio', direction: 'horizontal' },
    }),
    defineField({ name: 'motivation', title: 'Motivace', type: 'text', rows: 5 }),
    defineField({ name: 'healthNotes', title: 'Zdraví, alergie, strava', type: 'text', rows: 3 }),
    defineField({ name: 'internalNote', title: 'Interní poznámka', type: 'text', rows: 3 }),
    defineField({ name: 'gdprConsent', title: 'Souhlas se zpracováním údajů', type: 'boolean', readOnly: true }),
    defineField({ name: 'submittedAt', title: 'Odesláno', type: 'datetime', readOnly: true }),
  ],
  orderings: [{ title: 'Nejnovější', name: 'submittedDesc', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { firstName: 'firstName', lastName: 'lastName', project: 'project.title.cs', status: 'status' },
    prepare: ({ firstName, lastName, project, status }) => ({
      title: `${firstName ?? ''} ${lastName ?? ''}`.trim() || 'Nová přihláška',
      subtitle: [labelFor(applicationStatuses, status), project].filter(Boolean).join(' · '),
    }),
  },
})
