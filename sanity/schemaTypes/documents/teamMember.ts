import { UserIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const teamSections = [
  { title: 'Jádro spolku (stránka O nás)', value: 'core' },
  { title: 'Letní tábor', value: 'camp' },
  { title: 'Erasmus+', value: 'erasmus' },
  { title: 'Akce pro dospělé', value: 'adults' },
]

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Člen týmu',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({ name: 'name', title: 'Jméno a příjmení', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'nickname', title: 'Přezdívka', type: 'string' }),
    defineField({
      name: 'role',
      title: 'Role',
      description: 'Např. hlavní vedoucí, vedoucí, zdravotnice, kuchařka.',
      type: 'string',
    }),
    defineField({
      name: 'sections',
      title: 'Kde působí',
      description: 'Podle toho se člen ukáže na stránce O nás (jádro spolku), Letní tábor, Erasmus+ nebo Akce pro dospělé. Může být ve více částech.',
      type: 'array',
      of: [{ type: 'string' }],
      initialValue: ['camp'],
      options: { list: teamSections, layout: 'grid' },
    }),
    defineField({ name: 'photo', title: 'Fotka', description: 'Portrét do kolečka. Když je nahraná karta níže, web ukáže kartu.', type: 'imageWithAlt' }),
    defineField({
      name: 'card',
      title: 'Karta „Poznejte náš tým“',
      description: 'Grafická karta s fotkou a popisky. Zobrazí se na webu celá místo kolečka s fotkou.',
      type: 'imageWithAlt',
    }),
    defineField({ name: 'quote', title: 'Citát / pár slov o sobě', type: 'text', rows: 4 }),
    defineField({
      name: 'active',
      title: 'Aktivní člen',
      description: 'Vypnutím se člen skryje z webu, ale zůstane v archivu.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'order',
      title: 'Pořadí',
      description: 'Nižší číslo = výš na stránce.',
      type: 'number',
      initialValue: 100,
    }),
  ],
  orderings: [
    { title: 'Pořadí', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }, { field: 'name', direction: 'asc' }] },
  ],
  preview: {
    select: { name: 'name', nickname: 'nickname', role: 'role', active: 'active', photo: 'photo', card: 'card' },
    prepare: ({ name, nickname, role, active, photo, card }) => ({
      media: card?.asset ? card : photo,
      title: nickname && nickname !== name ? `${name} (${nickname})` : name,
      subtitle: [role, active === false && 'neaktivní'].filter(Boolean).join(' · '),
    }),
  },
})
