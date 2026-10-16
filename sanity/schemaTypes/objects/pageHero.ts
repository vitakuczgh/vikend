import { defineField, defineType } from 'sanity'

/** Úvodní blok podstránky (nadtitulek, nadpis, text, obrázek). */
export const pageHero = defineType({
  name: 'pageHero',
  title: 'Úvod stránky',
  type: 'object',
  fields: [
    defineField({ name: 'eyebrow', title: 'Nadtitulek', type: 'string' }),
    defineField({ name: 'title', title: 'Nadpis', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
    defineField({ name: 'image', title: 'Obrázek', type: 'imageWithAlt' }),
  ],
})

/** Nadpis a krátký úvod jedné sekce stránky. Nadpis se ukazuje i v podmenu stránky. */
export const sectionIntro = defineType({
  name: 'sectionIntro',
  title: 'Sekce',
  type: 'object',
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: 'title',
      title: 'Nadpis sekce',
      description: 'Zobrazuje se i v podmenu stránky.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'text', title: 'Úvodní text', type: 'text', rows: 3 }),
  ],
})
