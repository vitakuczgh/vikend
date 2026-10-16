import { CalendarIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

import { eventStatuses, labelFor } from '../constants'
import { galleryField } from '../objects/gallery'

const kinds = [
  { title: 'Tábor pro dospělé', value: 'camp' },
  { title: 'Víkendová akce', value: 'weekend' },
  { title: 'Výlet', value: 'trip' },
  { title: 'Jiné', value: 'other' },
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
      options: { list: kinds, layout: 'radio', direction: 'horizontal' },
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
