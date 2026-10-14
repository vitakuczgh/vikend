import { defineField, defineType } from 'sanity'

export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Obrázek',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Popis obrázku (alt)',
      description: 'Krátce popište, co je na obrázku. Čtou ho čtečky pro nevidomé a vyhledávače.',
      type: 'string',
      validation: (rule) =>
        rule.custom((alt, context) => {
          const parent = context.parent as { asset?: unknown } | undefined
          return parent?.asset && !alt ? 'Doplňte popis obrázku' : true
        }),
    }),
  ],
})
