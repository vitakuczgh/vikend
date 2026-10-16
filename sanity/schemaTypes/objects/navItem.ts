import { MenuIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

/** Položka hlavního menu s volitelným podmenu (rozbalí se v hlavičce). */
export const navItem = defineType({
  name: 'navItem',
  title: 'Položka menu',
  type: 'object',
  icon: MenuIcon,
  fields: [
    defineField({ name: 'label', title: 'Text', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'href',
      title: 'Adresa',
      description: 'Stránka webu začíná lomítkem (např. /tabor).',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'children',
      title: 'Podmenu',
      description: 'Odkazy na části stránky, např. /tabor#co-s-sebou. Kotvy sekcí najdete v adrese po kliknutí na podmenu stránky.',
      type: 'array',
      of: [defineArrayMember({ type: 'link' })],
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'href', children: 'children' },
    prepare: ({ title, subtitle, children }) => ({
      title,
      subtitle: [subtitle, children?.length && `${children.length} v podmenu`].filter(Boolean).join(' · '),
    }),
  },
})
