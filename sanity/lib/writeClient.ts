import 'server-only'

import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

// Klient pro zápis (ukládání přihlášek). Token má roli Editor, proto ho smí
// používat jen kód na serveru (Server Actions) – nikdy komponenty v prohlížeči.
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
  perspective: 'published',
})
