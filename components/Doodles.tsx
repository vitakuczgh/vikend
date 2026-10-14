// Ručně kreslené dekorace v okrové barvě (spirály jako v grafice spolku).
// Čistě dekorativní – aria-hidden, barvu berou z currentColor.

/** Spirála, která se při zobrazení dokreslí (uvnitř <Reveal> nebo s třídou draw-now). */
export function Swirl({ className = '', now = false }: { className?: string; now?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      className={`draw ${now ? 'draw-now' : ''} ${className}`}
    >
      <path
        pathLength={1}
        d="M62 60c0-4-5-5-7-2-4 5 1 12 8 12 9 0 14-10 11-18-4-11-18-14-27-8-12 8-12 26-2 35 12 11 33 9 42-4 11-15 7-38-9-48-17-11-42-6-52 12"
      />
    </svg>
  )
}

/** Ručně tažená vlnovka jako podtržení. */
export function Squiggle({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      preserveAspectRatio="none"
      className={`draw draw-now ${className}`}
    >
      <path pathLength={1} d="M3 10c18-7 30-7 44 0s28 6 42-1 30-7 44 0 30 6 42-1 18-4 22-2" />
    </svg>
  )
}

/** Světlušky blikající v tmavé sekci. Pozice jsou pevné, aby se render neměnil. */
const flies = [
  { left: '6%', top: '22%', d: 7, delay: 0, fx: 18, fy: -22 },
  { left: '14%', top: '68%', d: 6, delay: 1.5, fx: -12, fy: -16 },
  { left: '28%', top: '40%', d: 8, delay: 3, fx: 20, fy: 12 },
  { left: '41%', top: '82%', d: 6.5, delay: 0.8, fx: -16, fy: -20 },
  { left: '52%', top: '18%', d: 7.5, delay: 2.2, fx: 14, fy: 18 },
  { left: '63%', top: '58%', d: 6, delay: 4, fx: -20, fy: -10 },
  { left: '74%', top: '30%', d: 8.5, delay: 1.1, fx: 10, fy: -24 },
  { left: '86%', top: '74%', d: 7, delay: 2.8, fx: -14, fy: -18 },
  { left: '93%', top: '38%', d: 6, delay: 0.4, fx: -18, fy: 14 },
]

export function Fireflies() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {flies.map((fly, index) => (
        <span
          key={index}
          className="firefly absolute size-1.5 rounded-full bg-ochre-100 shadow-[0_0_10px_3px_rgb(242_227_204/0.6)]"
          style={
            {
              left: fly.left,
              top: fly.top,
              '--fd': `${fly.d}s`,
              '--fdelay': `${fly.delay}s`,
              '--fx': `${fly.fx}px`,
              '--fy': `${fly.fy}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
