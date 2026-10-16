import type { ReactNode } from 'react'

import { Reveal } from './Reveal'

type Props = {
  id: string
  intro: { title?: string | null; text?: string | null } | null | undefined
  children: ReactNode
  className?: string
  /** Tmavá varianta (olivové pozadí) */
  dark?: boolean
  aside?: ReactNode
}

/** Sekce podstránky s kotvou pro podmenu, nadpisem a úvodním textem ze Studia. */
export function Section({ id, intro, children, className = '', dark = false, aside }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-40 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2
              id={`${id}-title`}
              className={`text-3xl font-medium sm:text-5xl ${dark ? 'text-sand-50' : 'text-olive-900'}`}
            >
              {intro?.title}
            </h2>
            {intro?.text && (
              <p className={`mt-4 text-lg leading-relaxed ${dark ? 'text-sand-200' : 'text-ink-soft'}`}>{intro.text}</p>
            )}
          </div>
          {aside}
        </Reveal>
        <div className="mt-10 lg:mt-12">{children}</div>
      </div>
    </section>
  )
}
