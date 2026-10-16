import { urlFor } from '@/sanity/lib/image'
import type { SanityImageCrop, SanityImageHotspot, SanityImageAssetReference } from '@/sanity/types'

type GallerySource =
  | {
      _key: string
      asset: SanityImageAssetReference | null
      hotspot?: SanityImageHotspot | null
      crop?: SanityImageCrop | null
      alt?: string | null
      caption?: string | null
    }[]
  | null
  | undefined

export type GalleryItem = { key: string; thumb: string; full: string; alt: string; caption: string | null }

/** Připraví URL náhledů a velkých fotek už na serveru, do prohlížeče jdou jen řetězce. */
export function toGalleryItems(gallery: GallerySource, fallbackAlt: string): GalleryItem[] {
  return (gallery ?? [])
    .filter((image) => image.asset)
    .map((image) => {
      const source = { asset: image.asset!, hotspot: image.hotspot ?? undefined, crop: image.crop ?? undefined }
      return {
        key: image._key,
        thumb: urlFor(source).width(480).height(360).fit('crop').auto('format').url(),
        full: urlFor(source).width(1800).fit('max').auto('format').url(),
        alt: image.alt || image.caption || fallbackAlt,
        caption: image.caption ?? null,
      }
    })
}
