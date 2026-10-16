import { CalendarIcon, EarthGlobeIcon, EnvelopeIcon, SunIcon, UsersIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

// Jednorázové dokumenty s texty jednotlivých stránek webu (singletony).
// Samotné ročníky, výměny, akce a členy týmu web načítá z jejich vlastních dokumentů.

const hero = defineField({ name: 'hero', title: 'Úvod stránky', type: 'pageHero', group: 'hero' })
const seo = defineField({
  name: 'seoDescription',
  title: 'Popis pro vyhledávače',
  type: 'text',
  rows: 2,
  group: 'hero',
  validation: (rule) => rule.max(200),
})

export const campPage = defineType({
  name: 'campPage',
  title: 'Stránka Letní tábor',
  type: 'document',
  icon: SunIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'sections', title: 'Sekce' },
    { name: 'info', title: 'Jak to chodí' },
    { name: 'packing', title: 'Co s sebou' },
  ],
  fields: [
    hero,
    seo,
    defineField({
      name: 'currentSection',
      title: 'Sekce: letošní tábor',
      description: 'Údaje o termínu a ceně se berou z nejnovějšího ročníku.',
      type: 'sectionIntro',
      group: 'sections',
    }),
    defineField({ name: 'infoSection', title: 'Sekce: jak to u nás chodí', type: 'sectionIntro', group: 'sections' }),
    defineField({ name: 'packingSection', title: 'Sekce: co s sebou', type: 'sectionIntro', group: 'sections' }),
    defineField({ name: 'pastSection', title: 'Sekce: minulé ročníky', type: 'sectionIntro', group: 'sections' }),
    defineField({
      name: 'teamSection',
      title: 'Sekce: vedoucí',
      description: 'Ukáže tým letošního ročníku, případně všechny členy označené „Letní tábor“.',
      type: 'sectionIntro',
      group: 'sections',
    }),

    defineField({
      name: 'infoBlocks',
      title: 'Informace pro rodiče',
      description: 'Krátké bloky jako ubytování, strava, areál, pro koho je tábor…',
      type: 'array',
      group: 'info',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'infoBlock',
          fields: [
            defineField({ name: 'title', title: 'Nadpis', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'text', title: 'Text', type: 'blockContent' }),
            defineField({ name: 'image', title: 'Obrázek', type: 'imageWithAlt' }),
          ],
          preview: { select: { title: 'title', media: 'image' } },
        }),
      ],
    }),

    defineField({
      name: 'baseGallery',
      title: 'Fotky areálu',
      description: 'Zobrazí se pod informacemi pro rodiče.',
      type: 'array',
      group: 'info',
      of: [defineArrayMember({ type: 'galleryImage' })],
      options: { layout: 'grid' },
    }),

    defineField({
      name: 'packingList',
      title: 'Seznam věcí',
      type: 'array',
      group: 'packing',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'packingGroup',
          fields: [
            defineField({ name: 'title', title: 'Skupina', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'items', title: 'Věci', type: 'array', of: [{ type: 'string' }] }),
          ],
          preview: {
            select: { title: 'title', items: 'items' },
            prepare: ({ title, items }) => ({ title, subtitle: `${items?.length ?? 0} položek` }),
          },
        }),
      ],
    }),
    defineField({ name: 'packingNote', title: 'Poznámka k balení', type: 'text', rows: 4, group: 'packing' }),
  ],
  preview: { prepare: () => ({ title: 'Stránka Letní tábor' }) },
})

export const erasmusPage = defineType({
  name: 'erasmusPage',
  title: 'Stránka Erasmus+',
  type: 'document',
  icon: EarthGlobeIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'sections', title: 'Sekce' },
  ],
  fields: [
    hero,
    seo,
    defineField({ name: 'about', title: 'Co je Erasmus+', type: 'blockContent', group: 'hero' }),
    defineField({
      name: 'euNotice',
      title: 'Text o spolufinancování EU',
      description: 'Povinné uvedení podpory, zobrazí se v patičce stránky Erasmus+.',
      type: 'text',
      rows: 2,
      group: 'hero',
    }),
    defineField({ name: 'currentSection', title: 'Sekce: aktuální projekty', type: 'sectionIntro', group: 'sections' }),
    defineField({
      name: 'emptyText',
      title: 'Text, když není vypsaná žádná výměna',
      type: 'string',
      group: 'sections',
      initialValue: 'Momentálně nemáme vypsanou žádnou výměnu. Sledujte nás, nové projekty přidáváme průběžně.',
    }),
    defineField({ name: 'hostingSection', title: 'Sekce: námi pořádané', type: 'sectionIntro', group: 'sections' }),
    defineField({ name: 'sendingSection', title: 'Sekce: kam jsme vyslali', type: 'sectionIntro', group: 'sections' }),
    defineField({
      name: 'teamSection',
      title: 'Sekce: organizátoři',
      description: 'Ukáže členy týmu označené „Erasmus+“.',
      type: 'sectionIntro',
      group: 'sections',
    }),
  ],
  preview: { prepare: () => ({ title: 'Stránka Erasmus+' }) },
})

export const adultsPage = defineType({
  name: 'adultsPage',
  title: 'Stránka Akce pro dospělé',
  type: 'document',
  icon: CalendarIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'sections', title: 'Sekce' },
  ],
  fields: [
    hero,
    seo,
    defineField({ name: 'retreatSection', title: 'Sekce: novoroční retreaty', type: 'sectionIntro', group: 'sections' }),
    defineField({ name: 'campSection', title: 'Sekce: tábory pro dospělé', type: 'sectionIntro', group: 'sections' }),
    defineField({
      name: 'teamSection',
      title: 'Sekce: organizátoři',
      description: 'Ukáže členy týmu označené „Akce pro dospělé“.',
      type: 'sectionIntro',
      group: 'sections',
    }),
    defineField({
      name: 'emptyText',
      title: 'Text, když není žádná plánovaná akce',
      type: 'string',
      group: 'sections',
      initialValue: 'Termín dalšího ročníku brzy zveřejníme.',
    }),
  ],
  preview: { prepare: () => ({ title: 'Stránka Akce pro dospělé' }) },
})

export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'Stránka O nás',
  type: 'document',
  icon: UsersIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'story', title: 'Příběh' },
    { name: 'team', title: 'Tým' },
  ],
  fields: [
    hero,
    seo,
    defineField({ name: 'storySection', title: 'Sekce: náš příběh', type: 'sectionIntro', group: 'story' }),
    defineField({ name: 'story', title: 'Příběh', type: 'blockContent', group: 'story' }),
    defineField({ name: 'storyImage', title: 'Obrázek k příběhu', type: 'imageWithAlt', group: 'story' }),
    defineField({
      name: 'milestones',
      title: 'Důležité okamžiky',
      type: 'array',
      group: 'story',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'milestone',
          fields: [
            defineField({ name: 'year', title: 'Rok', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'text', title: 'Co se stalo', type: 'string', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'year', subtitle: 'text' } },
        }),
      ],
    }),
    defineField({
      name: 'teamSection',
      title: 'Sekce: jádro spolku',
      description: 'Ukáže členy týmu označené „Jádro spolku“.',
      type: 'sectionIntro',
      group: 'team',
    }),
  ],
  preview: { prepare: () => ({ title: 'Stránka O nás' }) },
})

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Stránka Kontakt',
  type: 'document',
  icon: EnvelopeIcon,
  groups: [
    { name: 'hero', title: 'Úvod', default: true },
    { name: 'form', title: 'Formulář' },
    { name: 'map', title: 'Mapa a cesta' },
  ],
  fields: [
    hero,
    seo,
    defineField({ name: 'formSection', title: 'Sekce: formulář', type: 'sectionIntro', group: 'form' }),
    defineField({
      name: 'formSuccess',
      title: 'Poděkování po odeslání',
      type: 'string',
      group: 'form',
      initialValue: 'Děkujeme, zprávu jsme dostali. Ozveme se co nejdřív.',
    }),
    defineField({ name: 'mapSection', title: 'Sekce: mapa areálu', type: 'sectionIntro', group: 'map' }),
    defineField({
      name: 'location',
      title: 'Poloha areálu',
      type: 'object',
      group: 'map',
      options: { columns: 2 },
      fields: [
        defineField({ name: 'lat', title: 'Zeměpisná šířka', type: 'number', initialValue: 50.4894162 }),
        defineField({ name: 'lng', title: 'Zeměpisná délka', type: 'number', initialValue: 15.7689263 }),
      ],
    }),
    defineField({ name: 'directions', title: 'Jak se k nám dostanete', type: 'blockContent', group: 'map' }),
  ],
  preview: { prepare: () => ({ title: 'Stránka Kontakt' }) },
})
