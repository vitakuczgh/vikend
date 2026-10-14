// Ručně kreslené obrázky do pozadí – jen obrysy v jemných barvách, jako tužkou.
// Čistě dekorativní (aria-hidden), pod obsahem a nereagují na myš.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Pár drobných kreseb do úvodu v pevné velikosti (nezvětšují se se šířkou obrazovky). */
export function HeroSketch() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="relative mx-auto h-full max-w-7xl">
        {/* Mrak */}
        <svg viewBox="0 0 80 48" className="sketch-drift absolute top-8 left-[24%] w-20 text-olive-200 sm:w-24" {...stroke}>
          <path d="M8 40c-9 0-10-13-1-15 0-11 13-15 20-8 4-10 20-11 25 0 9-2 16 6 12 14 7 2 6 10-1 10H9" />
          <path d="M24 32c2-3 6-4 9-2" opacity="0.6" />
        </svg>

        {/* Ptáci */}
        <svg viewBox="0 0 80 40" className="sketch-birds absolute top-16 left-[52%] hidden w-16 text-olive-200 md:block" {...stroke}>
          <path d="M2 14c5-6 10-7 14 0 4-7 9-6 14 0" />
          <path d="M40 6c4-4 7-5 10 0 3-5 6-4 10 0" />
          <path d="M50 28c3-3 5-4 7 0 2-4 5-3 7 0" />
        </svg>

        {/* Stan s táborákem dole v rohu */}
        <svg viewBox="0 0 140 70" className="absolute bottom-6 left-4 hidden w-32 text-olive-200 md:block lg:w-36" {...stroke}>
          <path d="M8 62l34-52 34 52M42 10v52M33 62l9-20 9 20M42 10l-4-6M42 10l5-6M2 64h82" />
          <path d="M96 64l32-9M97 55l32 9" />
          <g className="sketch-flicker text-ochre-500/70" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            <path d="M113 54c-11-7-8-17-2-25 0 7 5 9 8 12 5 6 2 11-6 13Z" />
          </g>
        </svg>
      </div>
    </div>
  )
}

const doodles = {
  leaf: 'M2 30C2 12 14 2 32 2c0 18-10 30-30 28ZM2 30 22 12',
  pinecone:
    'M15 2c-7 4-11 12-11 20s5 14 11 14 11-6 11-14S22 6 15 2ZM6 16h18M5 24h20M8 31h14M15 2v34',
  star: 'M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z',
  acorn: 'M6 14c0-6 4-10 10-10s10 4 10 10H6ZM8 14c0 10 3 16 8 18 5-2 8-8 8-18M16 4V0',
  mushroom: 'M2 16C2 7 9 2 16 2s14 5 14 14H2ZM12 16v12h8V16M9 9h2M20 7h2',
} as const

type Doodle = { kind: keyof typeof doodles; left: string; top: string; rotate: number; size: number }

/** Rozházené drobné kresbičky (listy, šišky, hvězdy…) do pozadí sekce. */
export function DoodleField({ items, className = '' }: { items: Doodle[]; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((item, index) => (
        <svg
          key={index}
          viewBox="0 0 34 38"
          className="sketch-bob absolute"
          style={{
            left: item.left,
            top: item.top,
            width: item.size,
            rotate: `${item.rotate}deg`,
            animationDelay: `${index * -1.3}s`,
          }}
          {...stroke}
          strokeWidth={2}
        >
          <path d={doodles[item.kind]} />
        </svg>
      ))}
    </div>
  )
}
