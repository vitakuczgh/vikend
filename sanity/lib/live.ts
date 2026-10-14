// Querying with "sanityFetch" will keep content automatically updated
// as long as "<SanityLive />" is rendered in the root layout, see
// https://github.com/sanity-io/next-sanity#live-content-api for more information.
import { defineLive, type StrictDefinedFetchType } from 'next-sanity/live'
import { client } from './client'

export const { sanityFetch, SanityLive } = defineLive({
  client,
  strict: true,
})

// Jediná sdílená 'use cache' hranice pro čtení obsahu. sanityFetch si uvnitř
// nastaví cacheTag/cacheLife a <SanityLive /> cache při změně obsahu obnoví.
export const cachedSanity: StrictDefinedFetchType = async (options) => {
  'use cache'
  return sanityFetch(options)
}
