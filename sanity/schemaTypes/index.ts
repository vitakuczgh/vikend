import { type SchemaTypeDefinition } from 'sanity'

import { homePage } from './documents/homePage'
import { siteSettings } from './documents/siteSettings'
import { imageWithAlt } from './objects/imageWithAlt'
import { link } from './objects/link'

// Dokumenty, které existují jen jednou (bez možnosti vytvořit další)
export const singletonTypes = new Set(['siteSettings', 'homePage'])

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [siteSettings, homePage, link, imageWithAlt],
}
