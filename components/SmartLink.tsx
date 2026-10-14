import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

type Props = Omit<ComponentProps<'a'>, 'href'> & {
  href: string | null | undefined
  children: ReactNode
}

/** Interní odkazy přes next/link, externí otevře v novém panelu. */
export function SmartLink({ href, children, ...rest }: Props) {
  if (!href) return <span className={rest.className}>{children}</span>

  if (href.startsWith('/') || href.startsWith('#')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    )
  }

  const external = /^https?:\/\//.test(href)
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  )
}

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-display text-base font-semibold transition duration-200 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sun-400 active:scale-[0.97]'

export const buttonStyles = {
  primary: `${buttonBase} bg-ember-600 text-canvas-50 shadow-[0_4px_0_var(--color-ember-700)] hover:-translate-y-0.5 hover:bg-ember-500 hover:shadow-[0_6px_0_var(--color-ember-700)]`,
  light: `${buttonBase} bg-canvas-50 text-forest-900 shadow-[0_4px_0_var(--color-canvas-200)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-canvas-200)]`,
  outline: `${buttonBase} border-2 border-current hover:bg-current/10`,
}
