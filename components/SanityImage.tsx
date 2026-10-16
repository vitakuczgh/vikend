import Image from 'next/image'

import { urlFor } from '@/sanity/lib/image'
import type { SanityImageCrop, SanityImageHotspot, SanityImageAssetReference } from '@/sanity/types'

export type SanityImageValue = {
  asset: SanityImageAssetReference | null
  hotspot: SanityImageHotspot | null
  crop: SanityImageCrop | null
  alt: string | null
  lqip: string | null
  dimensions: { width: number | null; height: number | null } | null
} | null

type Props = {
  image: SanityImageValue | undefined
  /** Šířka vygenerovaného obrázku v px (výchozí 1600) */
  width?: number
  /** Poměr stran šířka/výška; bez něj zůstane původní */
  aspect?: number
  sizes?: string
  className?: string
  preload?: boolean
}

export function SanityImage({ image, width = 1600, aspect, sizes, className, preload }: Props) {
  if (!image?.asset) return null

  const natural = image.dimensions
  const ratio = aspect ?? (natural?.width && natural?.height ? natural.width / natural.height : 1)
  const height = Math.round(width / ratio)

  let builder = urlFor({
    asset: image.asset,
    hotspot: image.hotspot ?? undefined,
    crop: image.crop ?? undefined,
  })
    .width(width)
    .auto('format')
  if (aspect) builder = builder.height(height).fit('crop')

  return (
    <Image
      src={builder.url()}
      alt={image.alt ?? ''}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
      preload={preload}
      // Rozmazaný náhled jen u obrázků nahoře stránky (jinak by zbytečně zvětšoval HTML)
      placeholder={preload && image.lqip ? 'blur' : 'empty'}
      blurDataURL={preload ? (image.lqip ?? undefined) : undefined}
    />
  )
}
