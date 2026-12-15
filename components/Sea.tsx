// Mořské kresby pro sekci „Letošní tábor“ ve vzhledu Moře.
// Čistě dekorativní (aria-hidden), barvu berou z currentColor.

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
