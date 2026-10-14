import { LinkIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const link = defineType({
  name: 'link',
  title: 'Odkaz',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Text odkazu',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'Adresa',
      description: 'Stránka webu začíná lomítkem (např. /tabor), jiný web celou adresou (https://…).',
      type: 'string',
      validation: (rule) =>
        rule.required().custom((value) =>
          !value || /^(\/|https?:\/\/|mailto:|tel:|#)/.test(value)
            ? true
            : 'Adresa musí začínat /, https://, mailto:, tel: nebo #',
        ),
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'href' },
  },
})
