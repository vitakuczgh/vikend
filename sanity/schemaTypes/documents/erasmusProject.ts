import { EarthGlobeIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { eventStatuses, labelFor } from '../constants'
import { galleryField } from '../objects/gallery'

export const erasmusRoles = [
  { title: 'Pořádáme my (hostitelé)', value: 'hosting' },
  { title: 'Vysíláme účastníky k partnerům', value: 'sending' },
]

export const erasmusProject = defineType({
  name: 'erasmusProject',
  title: 'Výměna Erasmus+',
  type: 'document',
  icon: EarthGlobeIcon,
  groups: [
    { name: 'basic', title: 'Základ', default: true },
    { name: 'content', title: 'Popis' },
    { name: 'application', title: 'Přihlášky' },
    { name: 'gallery', title: 'Galerie' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Název', type: 'localeString', group: 'basic', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      title: 'Adresa stránky',
      type: 'slug',
      group: 'basic',
      options: { source: 'title.cs', maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Naše role',
      type: 'string',
      group: 'basic',
      initialValue: 'sending',
      options: { list: erasmusRoles, layout: 'radio' },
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
    defineField({ name: 'country', title: 'Země', type: 'localeString', group: 'basic' }),
    defineField({ name: 'city', title: 'Město / místo', type: 'string', group: 'basic' }),
    defineField({ name: 'startDate', title: 'Začátek', type: 'date', group: 'basic' }),
    defineField({ name: 'endDate', title: 'Konec', type: 'date', group: 'basic' }),
    defineField({
      name: 'ageRange',
      title: 'Věk účastníků',
      type: 'object',
      group: 'basic',
      options: { columns: 2 },
      fields: [
        defineField({ name: 'from', title: 'Od (let)', type: 'number' }),
        defineField({ name: 'to', title: 'Do (let)', type: 'number' }),
      ],
    }),
    defineField({
      name: 'participants',
      title: 'Počet účastníků z našeho týmu',
      type: 'number',
      group: 'basic',
    }),
    defineField({
      name: 'partners',
      title: 'Partnerské organizace',
      type: 'array',
      group: 'basic',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'partner',
          fields: [
            defineField({ name: 'name', title: 'Název', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'country', title: 'Země', type: 'string' }),
            defineField({ name: 'url', title: 'Web', type: 'url' }),
          ],
          preview: { select: { title: 'name', subtitle: 'country' } },
        }),
      ],
    }),

    defineField({ name: 'summary', title: 'Krátký popis', type: 'localeText', group: 'content' }),
    defineField({ name: 'description', title: 'Popis', type: 'localeBlockContent', group: 'content' }),
    defineField({ name: 'coverImage', title: 'Hlavní obrázek', type: 'imageWithAlt', group: 'content' }),
    defineField({ name: 'projectNumber', title: 'Číslo projektu (grant)', type: 'string', group: 'content' }),
    defineField({ name: 'externalUrl', title: 'Odkaz na projekt', type: 'url', group: 'content' }),

    defineField({
      name: 'applicationsOpen',
      title: 'Přijímat přihlášky na webu',
      type: 'boolean',
      group: 'application',
      initialValue: false,
    }),
    defineField({ name: 'applicationDeadline', title: 'Uzávěrka přihlášek', type: 'date', group: 'application' }),
    defineField({ name: 'capacity', title: 'Počet míst', type: 'number', group: 'application' }),
    defineField({
      name: 'costInfo',
      title: 'Co je hrazeno a co platí účastník',
      type: 'localeText',
      group: 'application',
    }),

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
    select: {
      title: 'title.cs',
      country: 'country.cs',
      start: 'startDate',
      role: 'role',
      status: 'status',
      media: 'coverImage',
    },
    prepare: ({ title, country, start, role, status, media }) => ({
      title,
      subtitle: [
        role === 'hosting' ? 'Pořádáme' : 'Vysíláme',
        country,
        start?.slice(0, 4),
        labelFor(eventStatuses, status),
      ]
        .filter(Boolean)
        .join(' · '),
      media,
    }),
  },
})
