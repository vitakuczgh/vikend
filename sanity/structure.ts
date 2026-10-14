import { CogIcon, HomeIcon } from '@sanity/icons'
import type { StructureResolver } from 'sanity/structure'

import { singletonTypes } from './schemaTypes'

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Obsah')
    .items([
      S.listItem()
        .title('Úvodní stránka')
        .icon(HomeIcon)
        .child(S.document().schemaType('homePage').documentId('homePage').title('Úvodní stránka')),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? '')),
      S.divider(),
      S.listItem()
        .title('Nastavení webu')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Nastavení webu')),
    ])
