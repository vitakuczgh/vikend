import { ImagesIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

/** Fotka do galerie – popis je volitelný, aby šlo rychle nahrát desítky fotek. */
export const galleryImage = defineType({
  name: 'galleryImage',
  title: 'Fotka',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({ name: 'caption', title: 'Popisek', type: 'string' }),
    defineField({
      name: 'alt',
      title: 'Popis obrázku (alt)',
      description: 'Nepovinné. Pokud chybí, použije se popisek.',
      type: 'string',
    }),
  ],
})

/** Pole s galerií pro ročníky, výměny i akce. Fotky lze přetáhnout hromadně. */
export function galleryField(options: { group?: string } = {}) {
  return defineField({
    name: 'gallery',
    title: 'Galerie',
    description: 'Fotky můžete přetáhnout do pole hromadně.',
    type: 'array',
    icon: ImagesIcon,
    group: options.group,
    of: [defineArrayMember({ type: 'galleryImage' })],
    options: { layout: 'grid' },
  })
}
