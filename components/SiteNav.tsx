'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { SmartLink, buttonStyles } from './SmartLink'

type NavLink = { _key: string; label: string | null; href: string | null }

type Props = {
  links: NavLink[]
  cta: { label: string | null; href: string | null } | null
}

function isActive(pathname: string, href: string | null) {
  if (!href?.startsWith('/')) return false
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNav({ links, cta }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Po kliknutí na odkaz mobilní menu zavřít
  const close = () => setOpen(false)

  return (
    <>
      <nav aria-label="Hlavní menu" className="hidden items-center gap-1 lg:flex">
        {links.map((link) => (
          <SmartLink
            key={link._key}
            href={link.href}
            aria-current={isActive(pathname, link.href) ? 'page' : undefined}
            className="rounded-full px-4 py-2 font-display font-medium text-forest-900 transition hover:bg-moss-100 aria-[current=page]:bg-forest-900 aria-[current=page]:text-canvas-50"
          >
            {link.label}
          </SmartLink>
        ))}
        {cta?.href && (
          <SmartLink href={cta.href} className={`${buttonStyles.primary} ml-3 py-2.5`}>
            {cta.label}
          </SmartLink>
        )}
      </nav>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="relative z-50 grid size-12 place-items-center rounded-full bg-forest-900 text-canvas-50 lg:hidden"
      >
        <span className="sr-only">{open ? 'Zavřít menu' : 'Otevřít menu'}</span>
        <span aria-hidden className="flex w-5 flex-col gap-1.5">
          <span className={`h-0.5 rounded bg-current transition ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`h-0.5 rounded bg-current transition ${open ? 'opacity-0' : ''}`} />
          <span className={`h-0.5 rounded bg-current transition ${open ? '-translate-y-2 -rotate-45' : ''}`} />
        </span>
      </button>

      <div
        id="mobile-menu"
        hidden={!open}
        className="grain fixed inset-0 z-40 overflow-y-auto bg-forest-900 px-6 pt-28 pb-10 text-canvas-50 lg:hidden"
      >
        <nav aria-label="Mobilní menu" className="flex flex-col gap-2">
          {links.map((link) => (
            <SmartLink
              key={link._key}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              onClick={close}
              className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition hover:bg-white/10 aria-[current=page]:text-sun-400"
            >
              {link.label}
            </SmartLink>
          ))}
          {cta?.href && (
            <SmartLink href={cta.href} onClick={close} className={`${buttonStyles.primary} mt-6 text-lg`}>
              {cta.label}
            </SmartLink>
          )}
        </nav>
      </div>
    </>
  )
}
