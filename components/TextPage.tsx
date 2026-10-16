import type { ReactNode } from 'react'

import { Squiggle } from './Doodles'

/** Jednoduchá textová stránka (táborový řád, storno podmínky). */
export function TextPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 pt-14 pb-24 sm:px-6 lg:pt-20">
      <p className="relative inline-block font-display text-xl text-ochre-600 italic sm:text-2xl">
        {eyebrow}
        <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-ochre-500" />
      </p>
      <h1 className="mt-3 text-4xl font-medium text-olive-900 sm:text-5xl">{title}</h1>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink-soft [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:text-olive-900">
        {children}
      </div>
    </article>
  )
}
