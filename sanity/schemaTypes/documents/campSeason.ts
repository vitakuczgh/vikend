import { SunIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { apiVersion } from '../../env'
import { eventStatuses, labelFor } from '../constants'
import { galleryField } from '../objects/gallery'

export const campSeason = defineType({
  name: 'campSeason',
  title: 'Ročník tábora',
  type: 'document',
  icon: SunIcon,
  groups: [
    { name: 'basic', title: 'Základ', default: true },
    { name: 'registration', title: 'Přihlášky a cena' },
    { name: 'content', title: 'Popis a dokumenty' },
    { name: 'gallery', title: 'Galerie' },
  ],
  fields: [
    defineField({
      name: 'year',
      title: 'Rok',
      type: 'number',
      group: 'basic',
      validation: (rule) =>
        rule
          .required()
          .integer()
          .min(2000)
          .max(2100)
          .custom(async (year, context) => {
            if (!year) return true
            const id = context.document?._id.replace(/^drafts\./, '')
            const count = await context
              .getClient({ apiVersion })
              .fetch<number>(
                'count(*[_type == "campSeason" && year == $year && !(_id in [$id, "drafts." + $id])])',
                { year, id },
              )
            return count === 0 ? true : `Ročník ${year} už existuje`
          }),
    }),
    defineField({
      name: 'theme',
      title: 'Celotáborové téma',
      type: 'string',
      group: 'basic',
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
    defineField({
      name: 'place',
      title: 'Místo',
      type: 'string',
      group: 'basic',
      initialValue: 'Vítězná-Hájemství 1, Dvůr Králové nad Labem',
    }),
    defineField({
      name: 'ageRange',
      title: 'Věk dětí',
      type: 'object',
      group: 'basic',
      options: { columns: 2 },
      fields: [
        defineField({ name: 'from', title: 'Od (let)', type: 'number', initialValue: 8 }),
        defineField({ name: 'to', title: 'Do (let)', type: 'number', initialValue: 16 }),
      ],
    }),

    defineField({
      name: 'registrationOpen',
      title: 'Přijímat přihlášky na webu',
      description: 'Zapnutím se na webu ukáže formulář přihlášky.',
      type: 'boolean',
      group: 'registration',
      initialValue: false,
    }),
    defineField({
      name: 'capacity',
      title: 'Kapacita (dětí)',
      description: 'Po naplnění už formulář další přihlášku nepřijme. Prázdné = bez omezení.',
      type: 'number',
      group: 'registration',
    }),
    defineField({
      name: 'childQuestion',
      title: 'Otázka pro táborníka v přihlášce',
      description: 'Nepovinná otázka k tématu, např. „Kterou Disney pohádku máš nejraději a proč?“',
      type: 'string',
      group: 'registration',
    }),
    defineField({
      name: 'pricing',
      title: 'Cena',
      type: 'object',
      group: 'registration',
      fields: [
        defineField({ name: 'price', title: 'Cena (Kč)', type: 'number' }),
        defineField({ name: 'note', title: 'Poznámka k ceně', type: 'text', rows: 2 }),
      ],
    }),

    defineField({ name: 'summary', title: 'Krátký popis', type: 'text', rows: 3, group: 'content' }),
    defineField({ name: 'description', title: 'Popis tábora', type: 'blockContent', group: 'content' }),
    defineField({
      name: 'look',
      title: 'Vzhled na webu',
      description: 'Les: zelená sekce s fotkou. Moře: noční moře s vlnami a plakátem (hlavní obrázek) vpravo. Platí pro sekci letošního tábora na stránce Tábor.',
      type: 'string',
      options: {
        list: [
          { title: 'Les', value: 'forest' },
          { title: 'Moře', value: 'sea' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'forest',
      group: 'content',
    }),
    defineField({ name: 'coverImage', title: 'Hlavní obrázek', type: 'imageWithAlt', group: 'content' }),
    defineField({
      name: 'documents',
      title: 'Dokumenty ke stažení',
      description: 'Např. informace před odjezdem, seznam věcí, potvrzení od lékaře.',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'downloadFile',
          fields: [
            defineField({ name: 'title', title: 'Název', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'file', title: 'Soubor', type: 'file', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'title', subtitle: 'file.asset.originalFilename' } },
        }),
      ],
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
  orderings: [{ title: 'Rok (od nejnovějšího)', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] }],
  preview: {
    select: { year: 'year', theme: 'theme', status: 'status', media: 'coverImage' },
    prepare: ({ year, theme, status, media }) => ({
      title: `Tábor ${year ?? '?'}${theme ? ` – ${theme}` : ''}`,
      subtitle: labelFor(eventStatuses, status),
      media,
    }),
  },
})
