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

/**
 * Odhalení při scrollu. Obsah, který je vidět hned po načtení, se nikdy neskrývá
 * (rychlé zobrazení stránky). Animuje se jen to, co je zatím pod okrajem obrazovky.
 */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div', plain = false }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => el.setAttribute('data-visible', '')
    if (el.getBoundingClientRect().top < window.innerHeight) {
      show()
      return
    }
    el.setAttribute('data-pending', '')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show()
          el.removeAttribute('data-pending')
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
