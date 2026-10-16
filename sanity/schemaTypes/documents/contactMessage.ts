import { EnvelopeIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { labelFor } from '../constants'

export const contactTopics = [
  { title: 'Letní tábor', value: 'camp' },
  { title: 'Erasmus+', value: 'erasmus' },
  { title: 'Akce pro dospělé', value: 'adults' },
  { title: 'Něco jiného', value: 'other' },
]

export const contactMessage = defineType({
  name: 'contactMessage',
  title: 'Zpráva z webu',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: 'status',
      title: 'Stav',
      type: 'string',
      initialValue: 'new',
      options: {
        list: [
          { title: 'Nová', value: 'new' },
          { title: 'Vyřízená', value: 'done' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({ name: 'name', title: 'Jméno', type: 'string', readOnly: true }),
    defineField({ name: 'email', title: 'E-mail', type: 'string', readOnly: true }),
    defineField({ name: 'phone', title: 'Telefon', type: 'string', readOnly: true }),
    defineField({ name: 'topic', title: 'Téma', type: 'string', readOnly: true, options: { list: contactTopics } }),
    defineField({ name: 'message', title: 'Zpráva', type: 'text', rows: 8, readOnly: true }),
    defineField({ name: 'internalNote', title: 'Interní poznámka', type: 'text', rows: 3 }),
    defineField({ name: 'submittedAt', title: 'Odesláno', type: 'datetime', readOnly: true }),
  ],
  orderings: [{ title: 'Nejnovější', name: 'submittedDesc', by: [{ field: 'submittedAt', direction: 'desc' }] }],
  preview: {
    select: { name: 'name', topic: 'topic', status: 'status', submittedAt: 'submittedAt' },
    prepare: ({ name, topic, status, submittedAt }) => ({
      title: `${status === 'done' ? '✓ ' : '● '}${name ?? 'Bez jména'}`,
      subtitle: [labelFor(contactTopics, topic), submittedAt && new Date(submittedAt).toLocaleDateString('cs-CZ')]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
