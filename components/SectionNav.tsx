'use client'

import { useEffect, useState } from 'react'

type Item = { id: string; label: string }

/**
 * Podmenu stránky: přilepí se pod hlavičku a zvýrazní sekci, ve které právě jste.
 * Odkazy jsou obyčejné kotvy, takže fungují i bez JavaScriptu.
 */
export function SectionNav({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length) setActive(visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0].target.id)
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [items])

  if (items.length < 2) return null

  return (
    <nav
      aria-label="Sekce stránky"
      className="sticky top-[calc(5rem+1px)] z-20 border-b border-sand-200 bg-sand-50/90 backdrop-blur-md sm:top-[calc(5.5rem+1px)]"
    >
      <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'true' : undefined}
              className="block rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-olive-100 hover:text-olive-900 aria-[current]:bg-olive-700 aria-[current]:text-sand-50"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
