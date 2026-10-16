import { defineField, defineType } from 'sanity'

// Dvojjazyčná pole pro Erasmus+ (čeština povinně, angličtina pro zahraniční partnery)

export const localeString = defineType({
  name: 'localeString',
  title: 'Text CZ / EN',
  type: 'object',
  fields: [
    defineField({ name: 'cs', title: 'Česky', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'en', title: 'English', type: 'string' }),
  ],
})

export const localeText = defineType({
  name: 'localeText',
  title: 'Delší text CZ / EN',
  type: 'object',
  fields: [
    defineField({ name: 'cs', title: 'Česky', type: 'text', rows: 4 }),
    defineField({ name: 'en', title: 'English', type: 'text', rows: 4 }),
  ],
})

export const localeBlockContent = defineType({
  name: 'localeBlockContent',
  title: 'Formátovaný text CZ / EN',
  type: 'object',
  fields: [
    defineField({ name: 'cs', title: 'Česky', type: 'blockContent' }),
    defineField({ name: 'en', title: 'English', type: 'blockContent' }),
  ],
})
