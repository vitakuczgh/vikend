// Vzhled „Moře“ pro sekci letošního tábora (homepage i /tabor).
// Kresby jsou čistě dekorativní (aria-hidden), barvu berou z currentColor.
import type { ReactNode } from 'react'

import { Fireflies } from './Doodles'
import { SmartLink } from './SmartLink'
import { Reveal } from './Reveal'
import { SanityImage, type SanityImageValue } from './SanityImage'
import { TiltCard } from './TiltCard'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Vlny jako přechod sekce (místo lesa). Dvě vrstvy se pomalu pohupují. */
export function Waves({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`relative -mb-px h-14 overflow-hidden sm:h-20 ${className}`}>
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="sketch-drift absolute inset-y-0 -left-10 h-full w-[calc(100%+5rem)] opacity-50"
        fill="currentColor"
      >
        <path d="M0 40c60-22 120-22 180 0s120 22 180 0 120-22 180 0 120 22 180 0 120-22 180 0 120 22 180 0 120-22 180 0 120 22 180 0V80H0Z" />
      </svg>
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="sketch-drift-slow absolute inset-y-0 -left-10 h-full w-[calc(100%+5rem)]"
        fill="currentColor"
      >
        <path d="M0 52c48-18 96-18 144 0s96 18 144 0 96-18 144 0 96 18 144 0 96-18 144 0 96 18 144 0 96-18 144 0 96 18 144 0 96-18 144 0 96 18 144 0V80H0Z" />
      </svg>
    </div>
  )
}

export function CompassRose({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={className} {...stroke} strokeWidth={2}>
      <circle cx="60" cy="60" r="52" />
      <circle cx="60" cy="60" r="44" opacity="0.5" />
      <path d="M60 8 68 52 60 60 52 52Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M60 112 52 68 60 60 68 68Z" />
      <path d="M8 60 52 52 60 60 52 68Z" />
      <path d="M112 60 68 68 60 60 68 52Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M28 28 56 56M92 28 64 56M28 92 56 64M92 92 64 64" opacity="0.5" />
    </svg>
  )
}

export function SkullFlag({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 80" className={className} {...stroke}>
      <path d="M10 6v70" />
      <path d="M10 8c18-6 30 8 58 0-4 14-4 28 0 40-28 8-40-6-58 0" />
      <circle cx="38" cy="24" r="8" />
      <path d="M35 24h.1M41 24h.1" strokeWidth={3.5} />
      <path d="M26 36l24 6M50 36l-24 6" />
    </svg>
  )
}

/** Údaje (termín, cena…) na lehce nakřivo položených cedulkách. */
export function SeaFacts({ facts, className = '' }: { facts: { key: string; label: string | null; value: string | null }[]; className?: string }) {
  if (!facts.length) return null
  return (
    <dl className={`flex flex-wrap gap-3 ${className}`}>
      {facts.map((fact, index) => (
        <div
          key={fact.key}
          className={`rounded-2xl border border-dashed border-ochre-500/60 bg-olive-800/60 px-5 py-3 transition duration-300 hover:rotate-0 ${index % 2 ? 'rotate-1' : '-rotate-1'}`}
        >
          <dt className="text-xs font-semibold tracking-wide text-sand-200 uppercase">{fact.label}</dt>
          <dd className="font-display text-lg text-sand-50">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Tmavá „noční moře“ sekce: vlny místo lesa, světlušky, kompas a houpající se obrázek (plakát) vpravo. */
export function SeaBand({
  labelledBy,
  image,
  children,
  below,
  href,
  imageLabel,
  imageFirstOnMobile,
}: {
  labelledBy: string
  image: SanityImageValue | null | undefined
  children: ReactNode
  /** Obsah pod obrázkem v pravém sloupci (např. galerie) */
  below?: ReactNode
  /** Kam vede klik na obrázek (např. stránka tábora) */
  href?: string | null
  /** Popisek odkazu na obrázku pro čtečky */
  imageLabel?: string | null
  /** Na mobilu dát obrázek nad text */
  imageFirstOnMobile?: boolean
}) {
  const poster = image?.asset && (
    <div className="-rotate-2 rounded-lg bg-sand-50 p-2 shadow-[0_40px_70px_-25px_rgb(0_0_0/0.6)] transition duration-500 hover:rotate-0">
      <SanityImage image={image} width={1100} sizes="(min-width: 1024px) 45vw, 90vw" className="w-full rounded-md" />
    </div>
  )
  return (
    <section aria-labelledby={labelledBy}>
      <Waves className="text-olive-900" />
      <div className="relative overflow-hidden bg-olive-900 text-sand-100">
        <Fireflies />
        <CompassRose className="sketch-spin absolute -top-16 -left-16 size-72 text-sand-50/5" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-24">
          <Reveal>{children}</Reveal>
          {(image?.asset || below) && (
            <Reveal delay={150} className={`relative mx-auto flex w-full max-w-xl flex-col gap-8 ${imageFirstOnMobile ? '-order-1 mt-6 lg:order-none lg:mt-0' : ''}`}>
              {image?.asset && (
                <div className="relative">
                  <SkullFlag className="absolute -top-12 -right-2 z-10 size-20 rotate-6 text-ochre-500" />
                  <div className="sketch-bob">
                    <TiltCard>
                      {href ? (
                        <SmartLink href={href} aria-label={imageLabel ?? undefined} className="block rounded-lg">
                          {poster}
                        </SmartLink>
                      ) : (
                        poster
                      )}
                    </TiltCard>
                  </div>
                </div>
              )}
              {below}
            </Reveal>
          )}
        </div>
        <Waves className="text-sand-50" />
      </div>
    </section>
  )
}
