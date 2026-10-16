'use client'

import { useEffect, useRef, useState } from 'react'

const RADIUS = 21
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Lišta průběhu čtení nahoře a kulaté tlačítko „nahoru“ s kroužkem průběhu.
 * Průběh se zapisuje přímo do stylů (bez překreslování Reactu při každém scrollu).
 */
export function ScrollHelpers() {
  const bar = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress))
      setVisible(window.scrollY > window.innerHeight * 0.6)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  function toTop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    // Fokus zpět na začátek stránky (pro klávesnici a čtečky)
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
  }

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 z-50 h-1"
        style={{ top: 'env(safe-area-inset-top, 0px)' }}
      >
        <div ref={bar} className="h-full origin-left bg-ochre-500" style={{ transform: 'scaleX(0)' }} />
      </div>

      <button
        type="button"
        onClick={toTop}
        aria-label="Zpět nahoru"
        tabIndex={visible ? 0 : -1}
        className={`fixed right-4 z-30 grid size-12 place-items-center rounded-full bg-olive-700 text-sand-50 shadow-lg shadow-olive-900/25 transition duration-300 hover:-translate-y-0.5 hover:bg-olive-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ochre-500 sm:right-6 ${
          visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
        style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
          <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
          <circle
            ref={ring}
            cx="24"
            cy="24"
            r={RADIUS}
            fill="none"
            stroke="var(--color-ochre-500)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}
          />
        </svg>
        <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="relative size-5">
          <path
            fillRule="evenodd"
            d="M10 17a.75.75 0 0 1-.75-.75V5.56L5.53 9.28a.75.75 0 0 1-1.06-1.06l5-5a.75.75 0 0 1 1.06 0l5 5a.75.75 0 1 1-1.06 1.06l-3.72-3.72v10.69A.75.75 0 0 1 10 17Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </>
  )
}
