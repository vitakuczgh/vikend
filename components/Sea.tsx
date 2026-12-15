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

/** Kreslená pirátská loď na vlnách */
export function ShipSketch({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 200" className={className} {...stroke}>
      <path d="M22 132h176c-6 22-24 36-52 38H70c-26-2-42-16-48-38Z" />
      <path d="M34 148h150" opacity="0.5" />
      <circle cx="74" cy="141" r="3.5" />
      <circle cx="104" cy="141" r="3.5" />
      <circle cx="134" cy="141" r="3.5" />
      <circle cx="164" cy="141" r="3.5" />
      <path d="M22 132c-6-8-8-16-4-22l14 6" />
      <path d="M198 132l10-20" />
      <path d="M86 132V28" />
      <path d="M140 132V44" />
      <path d="M58 40c18 6 38 6 56 0-4 18-4 34 0 50-18 6-38 6-56 0 4-16 4-32 0-50Z" />
      <path d="M62 96c16 5 32 5 48 0-3 10-3 20 0 28-16 4-32 4-48 0 3-8 3-18 0-28Z" />
      <path d="M118 54c14 5 30 5 44 0-3 14-3 28 0 40-14 5-30 5-44 0 3-12 3-26 0-40Z" />
      <path d="M86 28c8-6 16 4 26-2-2 6-2 12 0 16-10 6-18-4-26 2" />
      <circle cx="99" cy="32" r="2.5" />
      <path d="M6 178c10-6 18-6 28 0s18 6 28 0 18-6 28 0 18 6 28 0 18-6 28 0 18 6 28 0 18-6 28 0" opacity="0.7" />
      <path d="M30 192c10-5 18-5 28 0s18 5 28 0 18-5 28 0 18 5 28 0 18-5 28 0" opacity="0.4" />
    </svg>
  )
}

type Fact = { key: string; label: string | null; value: string | null }

/** Malá kreslená ikonka podle názvu údaje (termín, místo, věk, cena), jinak kompas. */
function FactIcon({ label, className = '' }: { label: string | null; className?: string }) {
  const name = (label ?? '').toLowerCase()
  const props = {
    'aria-hidden': true,
    viewBox: '0 0 32 32',
    className,
    ...stroke,
    strokeWidth: 2,
  } as const
  if (name.startsWith('term') || name.includes('kdy'))
    return (
      <svg {...props}>
        <rect x="5" y="7" width="22" height="20" rx="3" />
        <path d="M5 13h22M11 4v6M21 4v6" />
        <path d="M11 19h.1M16 19h.1M21 19h.1M11 23h.1M16 23h.1" strokeWidth={3} />
      </svg>
    )
  if (name.startsWith('míst') || name.includes('kde'))
    return (
      <svg {...props}>
        <circle cx="16" cy="7" r="3" />
        <path d="M16 10v18M10 15h12" />
        <path d="M6 19c0 5 4 9 10 9s10-4 10-9" />
      </svg>
    )
  if (name.startsWith('věk'))
    return (
      <svg {...props}>
        <circle cx="12" cy="10" r="4" />
        <circle cx="22" cy="12" r="3" />
        <path d="M4 27c0-5 4-9 8-9s8 4 8 9M19 20c4-1 9 2 9 7" />
      </svg>
    )
  if (name.startsWith('cen'))
    return (
      <svg {...props}>
        <ellipse cx="16" cy="9" rx="10" ry="4" />
        <path d="M6 9v7c0 2 4 4 10 4s10-2 10-4V9" />
        <path d="M6 16v7c0 2 4 4 10 4s10-2 10-4v-7" />
      </svg>
    )
  return <CompassRose className={className} />
}

/** Údaje o ročníku (termín, místo, věk, cena). */
export function SeaFacts({ facts, className = '' }: { facts: Fact[]; className?: string }) {
  if (!facts.length) return null

  // Bez rámečků: kreslená ikonka, popisek kurzívou a hodnota
  return (
    <dl className={`grid max-w-xl gap-x-8 gap-y-6 sm:grid-cols-2 ${className}`}>
      {facts.map((fact) => (
        <div key={fact.key} className="flex items-start gap-4">
          <FactIcon label={fact.label} className="mt-1 size-9 shrink-0 text-ochre-500" />
          <div>
            <dt className="font-display text-base text-sand-200 italic">{fact.label}</dt>
            <dd className="font-display text-xl text-sand-50">{fact.value}</dd>
          </div>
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
  ship,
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
  /** Místo plakátu nakreslit pirátskou loď */
  ship?: boolean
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
          {(ship || image?.asset || below) && (
            <Reveal
              delay={150}
              className={`relative mx-auto flex w-full max-w-xl flex-col gap-8 ${imageFirstOnMobile ? '-order-1 mt-6 lg:order-none lg:mt-0' : ''}`}
            >
              {ship ? (
                <div className="relative mx-auto w-full max-w-md">
                  <SkullFlag className="absolute -top-6 right-4 size-16 rotate-6 text-ochre-500" />
                  <ShipSketch className="sketch-bob w-full text-sand-100" />
                </div>
              ) : (
                image?.asset && (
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
                )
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
