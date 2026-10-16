'use client'

/**
 * Obrázky ze Sanity zmenšuje přímo Sanity CDN (rychlé, s WebP/AVIF podle prohlížeče)
 * místo dvojího zpracování přes Next.js. Šetří to i limit optimalizace obrázků na Vercelu.
 * Poměr stran oříznutých obrázků (parametry w + h) zůstává zachovaný.
 */
export default function sanityImageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith('https://cdn.sanity.io/')) return src

  const url = new URL(src)
  const originalWidth = Number(url.searchParams.get('w'))
  const originalHeight = Number(url.searchParams.get('h'))
  url.searchParams.set('w', String(width))
  if (originalWidth && originalHeight) {
    url.searchParams.set('h', String(Math.round((width * originalHeight) / originalWidth)))
  }
  url.searchParams.set('q', String(quality ?? 75))
  url.searchParams.set('auto', 'format')
  return url.toString()
}
