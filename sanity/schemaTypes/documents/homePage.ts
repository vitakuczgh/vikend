import { HomeIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const homePage = defineType({
  name: 'homePage',
  title: 'Úvodní stránka',
  type: 'document',
  icon: HomeIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'highlight', title: 'Letošní tábor' },
    { name: 'pillars', title: 'Co děláme' },
    { name: 'about', title: 'O spolku' },
    { name: 'cta', title: 'Výzva na konci' },
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Úvodní blok',
      type: 'object',
      group: 'hero',
      fields: [
        defineField({
          name: 'eyebrow',
          title: 'Nadtitulek',
          description: 'Malý ručně psaný text nad nadpisem.',
          type: 'string',
        }),
        defineField({ name: 'title', title: 'Nadpis', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
        defineField({ name: 'primaryCta', title: 'Hlavní tlačítko', type: 'link' }),
        defineField({ name: 'secondaryCta', title: 'Vedlejší tlačítko', type: 'link' }),
        defineField({
          name: 'image',
          title: 'Obrázek',
          description: 'Když zůstane prázdné, zobrazí se logo.',
          type: 'imageWithAlt',
        }),
      ],
    }),

    defineField({
      name: 'highlight',
      title: 'Letošní tábor',
      type: 'object',
      group: 'highlight',
      fields: [
        defineField({
          name: 'look',
          title: 'Vzhled sekce',
          description: 'Les: zelená sekce s fotkou pod údaji. Moře: noční moře s vlnami a plakátem vpravo (hodí se k vodnímu nebo pirátskému tématu).',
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
        }),
        defineField({ name: 'eyebrow', title: 'Nadtitulek', type: 'string' }),
        defineField({ name: 'title', title: 'Nadpis (téma)', type: 'string' }),
        defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
        defineField({
          name: 'facts',
          title: 'Rychlé informace',
          description: 'Termín, věk, místo, cena… Zobrazí se jako kartičky.',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'fact',
              fields: [
                defineField({ name: 'label', title: 'Popisek', type: 'string', validation: (rule) => rule.required() }),
                defineField({ name: 'value', title: 'Hodnota', type: 'string', validation: (rule) => rule.required() }),
              ],
              preview: { select: { title: 'value', subtitle: 'label' } },
            }),
          ],
        }),
        defineField({ name: 'cta', title: 'Tlačítko', type: 'link' }),
        defineField({
          name: 'registerCta',
          title: 'Tlačítko přihlášky',
          description: 'Výrazné tlačítko vedle tlačítka výše, např. „Přihláška na tábor“ s odkazem /tabor/prihlaska. Když přihlášky nejsou otevřené, tlačítko se samo vypne.',
          type: 'link',
        }),
        defineField({ name: 'image', title: 'Obrázek', type: 'imageWithAlt' }),
      ],
    }),

    defineField({
      name: 'pillars',
      title: 'Co děláme',
      type: 'object',
      group: 'pillars',
      fields: [
        defineField({ name: 'title', title: 'Nadpis', type: 'string' }),
        defineField({ name: 'text', title: 'Úvodní text', type: 'text', rows: 3 }),
        defineField({
          name: 'cards',
          title: 'Karty',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'pillarCard',
              fields: [
                defineField({ name: 'title', title: 'Nadpis', type: 'string', validation: (rule) => rule.required() }),
                defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
                defineField({ name: 'link', title: 'Odkaz', type: 'link' }),
                defineField({ name: 'image', title: 'Obrázek', type: 'imageWithAlt' }),
                defineField({
                  name: 'tone',
                  title: 'Barva karty',
                  type: 'string',
                  initialValue: 'olive',
                  options: {
                    list: [
                      { title: 'Olivová', value: 'olive' },
                      { title: 'Tmavá zelená', value: 'dark' },
                      { title: 'Písková', value: 'sand' },
                    ],
                    layout: 'radio',
                  },
                }),
              ],
              preview: { select: { title: 'title', subtitle: 'link.href', media: 'image' } },
            }),
          ],
        }),
      ],
    }),

    defineField({
      name: 'about',
      title: 'O spolku',
      type: 'object',
      group: 'about',
      fields: [
        defineField({ name: 'eyebrow', title: 'Nadtitulek', type: 'string' }),
        defineField({ name: 'title', title: 'Nadpis', type: 'string' }),
        defineField({
          name: 'text',
          title: 'Text',
          type: 'array',
          of: [defineArrayMember({ type: 'block', styles: [{ title: 'Odstavec', value: 'normal' }], lists: [] })],
        }),
        defineField({
          name: 'stats',
          title: 'Čísla',
          description: 'Např. „23“ + „ročníků tábora“.',
          type: 'array',
          of: [
            defineArrayMember({
              type: 'object',
              name: 'stat',
              fields: [
                defineField({ name: 'value', title: 'Číslo', type: 'string', validation: (rule) => rule.required() }),
                defineField({ name: 'label', title: 'Popisek', type: 'string', validation: (rule) => rule.required() }),
              ],
              preview: { select: { title: 'value', subtitle: 'label' } },
            }),
          ],
        }),
        defineField({ name: 'link', title: 'Odkaz', type: 'link' }),
      ],
    }),

    defineField({
      name: 'closingCta',
      title: 'Výzva na konci stránky',
      type: 'object',
      group: 'cta',
      fields: [
        defineField({ name: 'title', title: 'Nadpis', type: 'string' }),
        defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
        defineField({ name: 'cta', title: 'Tlačítko', type: 'link' }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Úvodní stránka' }),
  },
})
