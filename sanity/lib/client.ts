import 'server-only'

import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

// Dataset je soukromý (obsahuje přihlášky s osobními údaji dětí), proto web čte
// obsah s tokenem jen pro čtení. Token zůstává na serveru – do prohlížeče se nikdy
// neposílá (<SanityLive /> si bere jen projectId a dataset).
const token = process.env.SANITY_API_READ_TOKEN

if (!token && process.env.NODE_ENV === 'production') {
  console.warn('Chybí SANITY_API_READ_TOKEN – soukromý dataset nepůjde načíst.')
}

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: true, // Set to false if statically generating pages, using ISR or tag-based revalidation
  // Na webu nikdy nezobrazovat koncepty, jen publikovaný obsah
  perspective: 'published',
})
