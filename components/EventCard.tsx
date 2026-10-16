import type { ReactNode } from 'react'

import type { GalleryItem } from '@/lib/gallery'

import { Gallery } from './Gallery'
import { Reveal } from './Reveal'
import { SanityImage, type SanityImageValue } from './SanityImage'

type Props = {
  title: string | null
  image?: SanityImageValue
  /** Termín, místo, věk… jako drobné štítky */
  meta: (string | number | null | undefined | false)[]
  status?: { label: string; highlight?: boolean } | null
  summary?: string | null
  gallery?: GalleryItem[]
  children?: ReactNode
  delay?: number
  /** Kompaktní karta pro proběhlé akce */
  compact?: boolean
}

/** Karta výměny Erasmus+ nebo akce pro dospělé. */
export function EventCard({ title, image, meta, status, summary, gallery = [], children, delay = 0, compact = false }: Props) {
  const chips = meta.filter((chip): chip is string => typeof chip === 'string' && chip.length > 0)

  return (
    <Reveal
      as="article"
      delay={delay}
      className={`group flex flex-col overflow-hidden rounded-[2rem] transition duration-300 hover:-translate-y-1 ${
        compact ? 'border border-sand-200 bg-sand-50' : 'bg-sand-100 shadow-sm hover:shadow-lg hover:shadow-olive-900/10'
      }`}
    >
      {!compact && image?.asset && (
        <SanityImage
          image={image}
          width={900}
          aspect={16 / 9}
          sizes="(min-width: 1024px) 40vw, 90vw"
          className="w-full object-cover transition duration-700 group-hover:scale-[1.02]"
        />
      )}
      <div className={`flex flex-1 flex-col gap-4 ${compact ? 'p-6' : 'p-7 sm:p-8'}`}>
        {status && (
          <span
            className={`self-start rounded-full px-3 py-1 text-sm font-semibold ${
              status.highlight ? 'bg-ochre-600 text-sand-50' : 'bg-olive-100 text-olive-800'
            }`}
          >
            {status.label}
          </span>
        )}
        <h3 className={`font-medium text-olive-900 ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>{title}</h3>
        {!!chips.length && (
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip} className="rounded-full border border-sand-300 px-3 py-1 text-sm text-ink-soft">
                {chip}
              </li>
            ))}
          </ul>
        )}
        {summary && <p className="leading-relaxed text-ink-soft">{summary}</p>}
        {children}
        {gallery.length > 0 && <Gallery items={gallery} alt={title ?? ''} preview={4} className="mt-2 grid-cols-2 sm:grid-cols-4" />}
      </div>
    </Reveal>
  )
}
