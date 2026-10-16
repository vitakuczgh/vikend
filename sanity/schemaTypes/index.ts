import { type SchemaTypeDefinition } from 'sanity'

import { adultEvent } from './documents/adultEvent'
import { adultRegistration } from './documents/adultRegistration'
import { bankPayment } from './documents/bankPayment'
import { campRegistration } from './documents/campRegistration'
import { campSeason } from './documents/campSeason'
import { erasmusApplication } from './documents/erasmusApplication'
import { erasmusProject } from './documents/erasmusProject'
import { contactMessage } from './documents/contactMessage'
import { homePage } from './documents/homePage'
import { aboutPage, adultsPage, campPage, contactPage, erasmusPage } from './documents/pages'
import { siteSettings } from './documents/siteSettings'
import { teamMember } from './documents/teamMember'
import { blockContent } from './objects/blockContent'
import { galleryImage } from './objects/gallery'
import { imageWithAlt } from './objects/imageWithAlt'
import { link } from './objects/link'
import { navItem } from './objects/navItem'
import { localeBlockContent, localeString, localeText } from './objects/locale'
import { pageHero, sectionIntro } from './objects/pageHero'
import { payment } from './objects/payment'

// Dokumenty, které existují jen jednou (bez možnosti vytvořit další)
export const singletonTypes = new Set([
  'siteSettings',
  'homePage',
  'campPage',
  'erasmusPage',
  'adultsPage',
  'aboutPage',
  'contactPage',
])

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    // Dokumenty
    siteSettings,
    homePage,
    campPage,
    erasmusPage,
    adultsPage,
    aboutPage,
    contactPage,
    contactMessage,
    campSeason,
    campRegistration,
    erasmusProject,
    erasmusApplication,
    adultEvent,
    adultRegistration,
    teamMember,
    bankPayment,
    // Objekty
    link,
    navItem,
    imageWithAlt,
    galleryImage,
    blockContent,
    localeString,
    localeText,
    localeBlockContent,
    payment,
    pageHero,
    sectionIntro,
  ],
}
