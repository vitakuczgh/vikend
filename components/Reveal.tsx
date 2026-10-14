'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  /** Zpoždění animace v ms (pro postupné odhalování karet) */
  delay?: number
  as?: 'div' | 'section' | 'article' | 'li'
  /** Jen označí prvek jako viditelný (pro vnořené animace), bez vlastního posunu */
  plain?: boolean
}

/** Při doscrollování nastaví `data-visible`, CSS se postará o animaci. */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div', plain = false }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute('data-visible', '')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref as never}
      className={`${plain ? '' : 'reveal'} ${className}`}
      style={delay ? ({ '--delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}
