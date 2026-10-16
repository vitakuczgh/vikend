import { defineArrayMember, defineType } from 'sanity'

/** Formátovaný text: odstavce, nadpisy, seznamy, tučné písmo a odkazy. */
export const blockContent = defineType({
  name: 'blockContent',
  title: 'Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Odstavec', value: 'normal' },
        { title: 'Nadpis', value: 'h3' },
        { title: 'Citace', value: 'blockquote' },
      ],
      lists: [
        { title: 'Odrážky', value: 'bullet' },
        { title: 'Číslovaný', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Tučně', value: 'strong' },
          { title: 'Kurzíva', value: 'em' },
        ],
        annotations: [
          {
            name: 'link',
            title: 'Odkaz',
            type: 'object',
            fields: [{ name: 'href', title: 'Adresa', type: 'string' }],
          },
        ],
      },
    }),
  ],
})
