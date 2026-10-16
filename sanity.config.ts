'use client'

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\app\studio\[[...tool]]\page.tsx` route
 */

import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {apiVersion, dataset, projectId} from './sanity/env'
import {schema, singletonTypes} from './sanity/schemaTypes'
import {structure} from './sanity/structure'
import {registrationsTool} from './sanity/tools/registrations'

// Singletony se nedají duplikovat, mazat ani vytvářet znovu
const singletonActions = new Set(['publish', 'discardChanges', 'restore'])

// Šablony, které předvyplní ročník / akci, když přihlášku zakládáte přímo v jejím seznamu
const refTemplate = (id: string, schemaType: string, field: string, title: string) => ({
  id,
  title,
  schemaType,
  parameters: [{name: 'refId', type: 'string'}],
  value: ({refId}: {refId: string}) => ({[field]: {_type: 'reference', _ref: refId}}),
})

const contextTemplates = [
  refTemplate('campRegistration-by-season', 'campRegistration', 'season', 'Přihláška do tohoto ročníku'),
  refTemplate('adultRegistration-by-event', 'adultRegistration', 'event', 'Přihláška na tuto akci'),
  refTemplate('erasmusApplication-by-project', 'erasmusApplication', 'project', 'Přihláška na tuto výměnu'),
]
const contextTemplateIds = new Set(contextTemplates.map((template) => template.id))

export default defineConfig({
  basePath: '/studio',
  title: 'Víkend z.s.',
  // Přihlášení přes token (ne cookie), aby Studio mohlo prokázat webu, kdo posílá připomínky
  auth: {loginMethod: 'token'},
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema: {
    ...schema,
    templates: (templates) => [
      ...templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
      ...contextTemplates,
    ],
  },
  document: {
    // Předvyplňující šablony nepatří do globálního tlačítka „Vytvořit“ (chybí jim ročník)
    newDocumentOptions: (prev, {creationContext}) =>
      creationContext.type === 'global'
        ? prev.filter((item) => !contextTemplateIds.has(item.templateId))
        : prev,
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({action}) => action && singletonActions.has(action))
        : input,
  },
  plugins: [
    structureTool({structure}),
    // Vision is for querying with GROQ from inside the Studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({defaultApiVersion: apiVersion}),
  ],
  // „Přihlášky“ hned vedle „Obsah“, Vision (GROQ dotazy) až za nimi
  tools: (prev) => {
    const [content, ...rest] = prev
    return [content, registrationsTool, ...rest]
  },
})
