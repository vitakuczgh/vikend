import type { SanityImageAssetReference } from '@/sanity/types'

type GallerySource =
  | {
      _key: string
      asset: SanityImageAssetReference | null
      alt?: string | null
      caption?: string | null
    }[]
  | null
  | undefined

/**
 * Kompaktní položka galerie: jen ID obrázku (bez celých URL), aby stránka s mnoha
 * fotkami byla co nejmenší. URL náhledů a velkých fotek skládá až prohlížeč (sanityImageUrl).
 */
export type GalleryItem = { key: string; ref: string; alt?: string; caption?: string }

export function toGalleryItems(gallery: GallerySource): GalleryItem[] {
  return (gallery ?? [])
    .filter((image) => image.asset?._ref)
    .map((image) => ({
      key: image._key,
      ref: image.asset!._ref,
      // Automatické popisky („Tábor 2019…“) nahradí společný popis galerie
      ...(image.alt && !image.alt.startsWith('Tábor ') ? { alt: image.alt } : {}),
      ...(image.caption ? { caption: image.caption } : {}),
    }))
}

/** URL obrázku na Sanity CDN z ID assetu („image-<hash>-<šířka>x<výška>-<přípona>“). */
export function sanityImageUrl(ref: string, params: Record<string, string | number>) {
  const [, hash, dimensions, extension] = ref.split('-')
  const query = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), auto: 'format' })
  return `https://cdn.sanity.io/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${hash}-${dimensions}.${extension}?${query}`
}
