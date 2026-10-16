import { CalendarIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { eventStatuses, labelFor } from '../constants'
import { galleryField } from '../objects/gallery'

export const adultEventKinds = [
  { title: 'Novoroční retreat', value: 'retreat' },
  { title: 'Tábor pro dospělé', value: 'camp' },
]

export const adultEvent = defineType({
  name: 'adultEvent',
  title: 'Akce pro dospělé',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    { name: 'basic', title: 'Základ', default: true },
    { name: 'registration', title: 'Přihlášky a cena' },
    { name: 'content', title: 'Popis' },
    { name: 'gallery', title: 'Galerie' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Název', type: 'string', group: 'basic', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      title: 'Adresa stránky',
      type: 'slug',
      group: 'basic',
      options: { source: 'title', maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Typ akce',
      type: 'string',
      group: 'basic',
      initialValue: 'camp',
      options: { list: adultEventKinds, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Stav',
      type: 'string',
      group: 'basic',
      initialValue: 'planned',
      options: { list: eventStatuses, layout: 'radio' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'startDate', title: 'Začátek', type: 'date', group: 'basic' }),
    defineField({ name: 'endDate', title: 'Konec', type: 'date', group: 'basic' }),
    defineField({ name: 'place', title: 'Místo', type: 'string', group: 'basic' }),

    defineField({
      name: 'registrationOpen',
      title: 'Přijímat přihlášky na webu',
      type: 'boolean',
      group: 'registration',
      initialValue: false,
    }),
    defineField({ name: 'capacity', title: 'Kapacita', type: 'number', group: 'registration' }),
    defineField({ name: 'price', title: 'Cena (Kč)', type: 'number', group: 'registration' }),
    defineField({ name: 'priceNote', title: 'Poznámka k ceně', type: 'string', group: 'registration' }),

    defineField({ name: 'summary', title: 'Krátký popis', type: 'text', rows: 3, group: 'content' }),
    defineField({ name: 'description', title: 'Popis', type: 'blockContent', group: 'content' }),
    defineField({ name: 'coverImage', title: 'Hlavní obrázek', type: 'imageWithAlt', group: 'content' }),

    defineField({
      name: 'team',
      title: 'Tým této akce',
      description: 'Vedoucí a organizátoři právě téhle akce. Když zůstane prázdné, ukáže se tým celé části webu.',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'teamMember' }] })],
    }),
    galleryField({ group: 'gallery' }),
  ],
  orderings: [{ title: 'Od nejnovější', name: 'startDesc', by: [{ field: 'startDate', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', start: 'startDate', status: 'status', media: 'coverImage' },
    prepare: ({ title, start, status, media }) => ({
      title,
      subtitle: [start && new Date(start).toLocaleDateString('cs-CZ'), labelFor(eventStatuses, status)]
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
