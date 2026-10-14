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
  'group/btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ochre-500'

export const buttonStyles = {
  primary: `${buttonBase} bg-ochre-600 text-sand-50 hover:bg-ochre-700`,
  light: `${buttonBase} bg-sand-50 text-olive-900 hover:bg-sand-100`,
  outline: `${buttonBase} border border-current hover:bg-current/10`,
}
