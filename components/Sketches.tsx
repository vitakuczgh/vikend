// Ručně kreslené obrázky do pozadí – jen obrysy v jemných barvách, jako tužkou.
// Čistě dekorativní (aria-hidden), pod obsahem a nereagují na myš.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M8 34c-9 0-10-13-1-15 0-11 13-15 20-8 4-10 20-11 25 0 9-2 16 6 12 14 7 2 6 10-1 10H9" />
      <path d="M24 26c2-3 6-4 9-2" opacity="0.6" />
    </g>
  )
}

function Bird({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6c4-5 8-6 11 0 3-6 7-5 11 0" />
}

/** Velká scéna do úvodu: kopce, slunce, mraky, ptáci, stan a táborák. */
export function HeroSketch({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 820"
      preserveAspectRatio="xMidYMax slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <g {...stroke} className="text-olive-200">
        {/* Kopce a hory v dálce */}
        <path d="M-10 772c90-30 170-48 260-30 70 14 120 4 190-22 80-30 150-24 220 6 60 26 120 32 190 10 90-28 170-36 250-8 70 24 130 30 200 14 60-13 110-6 150 5" />
        <path d="M520 758l44-54 22 22 40-58 56 82" opacity="0.8" />
        <path d="M570 722l15-4 7 6 10-9" opacity="0.6" />

        {/* Slunce */}
        <g className="sketch-spin" style={{ transformOrigin: '742px 128px' }}>
          <circle cx="742" cy="128" r="30" />
          <path d="M742 78v-14M742 192v-14M692 128h-14M806 128h-14M707 93l-10-10M787 173l-10-10M777 93l10-10M697 173l10-10" />
        </g>

        {/* Mraky */}
        <g className="sketch-drift">
          <Cloud x={260} y={70} s={1.4} />
        </g>
        <g className="sketch-drift-slow">
          <Cloud x={1040} y={210} s={1.1} />
        </g>

        {/* Ptáci */}
        <g className="sketch-birds">
          <Bird x={880} y={120} s={1.3} />
          <Bird x={922} y={98} />
          <Bird x={950} y={132} s={0.8} />
        </g>

        {/* Stan */}
        <g transform="translate(70 726) scale(0.6)">
          <path d="M0 92l58-88 58 88" />
          <path d="M58 4v88M42 92l16-34 16 34" />
          <path d="M58 4l-6-10M58 4l8-9" />
          <path d="M-14 94h146" />
        </g>
      </g>

      {/* Táborák – plamínky v okrové */}
      <g transform="translate(166 749) scale(0.65)" {...stroke}>
        <path className="text-olive-200" d="M0 46l52-14M2 32l52 14" />
        <g className="sketch-flicker text-ochre-500/60" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d="M27 30c-14-10-10-22-2-32 0 9 6 12 10 16 6 7 2 14-8 16Z" />
          <path d="M26 26c-4-4-3-9 0-12 1 4 4 6 4 9 0 2-2 3-4 3Z" />
        </g>
      </g>
    </svg>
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
