'use client'

import { useEffect, useRef } from 'react'

/** Číslo se při zobrazení „napočítá“. Jiný text než celé číslo nechá beze změny. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !/^\d+$/.test(value)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const target = Number(value)
    // U letopočtů nepočítat od nuly, jen posledních pár let
    const from = target > 1000 ? target - 40 : 0
    let frame = 0

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const duration = 1400
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        el.textContent = String(Math.round(from + (target - from) * eased))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(el)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {value}
    </span>
  )
}
