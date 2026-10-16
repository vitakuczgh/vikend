import { type SchemaTypeDefinition } from 'sanity'

import { adultEvent } from './documents/adultEvent'
import { adultRegistration } from './documents/adultRegistration'
import { campRegistration } from './documents/campRegistration'
import { campSeason } from './documents/campSeason'
import { erasmusApplication } from './documents/erasmusApplication'
import { erasmusProject } from './documents/erasmusProject'
import { homePage } from './documents/homePage'
import { siteSettings } from './documents/siteSettings'
import { teamMember } from './documents/teamMember'
import { blockContent } from './objects/blockContent'
import { galleryImage } from './objects/gallery'
import { imageWithAlt } from './objects/imageWithAlt'
import { link } from './objects/link'
import { localeBlockContent, localeString, localeText } from './objects/locale'
import { payment } from './objects/payment'

// Dokumenty, které existují jen jednou (bez možnosti vytvořit další)
export const singletonTypes = new Set(['siteSettings', 'homePage'])

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    // Dokumenty
    siteSettings,
    homePage,
    campSeason,
    campRegistration,
    erasmusProject,
    erasmusApplication,
    adultEvent,
    adultRegistration,
    teamMember,
    // Objekty
    link,
    imageWithAlt,
    galleryImage,
    blockContent,
    localeString,
    localeText,
    localeBlockContent,
    payment,
  ],
}
