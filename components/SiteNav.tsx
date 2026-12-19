'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { CtaLink, REGISTRATION_HREF, SmartLink, buttonStyles } from './SmartLink'

type NavLink = {
  _key: string
  label: string | null
  href: string | null
  children?: { _key: string; label: string | null; href: string | null }[] | null
}

type Props = {
  links: NavLink[]
  cta: { label: string | null; href: string | null } | null
  /** Text, když jsou přihlášky zavřené (jinak null) */
  closed: string | null
}

function isActive(pathname: string, href: string | null) {
  if (!href?.startsWith('/')) return false
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNav({ links, cta, closed }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Po kliknutí na odkaz mobilní menu zavřít
  const close = () => setOpen(false)

  return (
    <>
      <nav aria-label="Hlavní menu" className="hidden items-center gap-1 lg:flex">
        {links.map((link) =>
          link.children?.length ? (
            // Podmenu: otevře se najetím myší nebo tabulátorem (bez JavaScriptu)
            <div key={link._key} className="group relative">
              <SmartLink
                href={link.href}
                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                aria-haspopup="true"
                className="flex items-center gap-1 rounded-full px-4 py-2 font-medium text-olive-900 transition group-focus-within:bg-olive-100 group-hover:bg-olive-100 aria-[current=page]:bg-olive-100 aria-[current=page]:text-olive-950"
              >
                {link.label}
                <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4 opacity-60 transition group-hover:rotate-180">
                  <path fillRule="evenodd" d="M5.2 7.2a.75.75 0 0 1 1.06.02L10 11.1l3.74-3.88a.75.75 0 1 1 1.08 1.04l-4.28 4.44a.75.75 0 0 1-1.08 0L5.18 8.26a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
                </svg>
              </SmartLink>
              <div className="invisible absolute top-full left-0 z-40 pt-2 opacity-0 transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul className="min-w-60 rounded-2xl border border-sand-200 bg-sand-50 p-2 shadow-xl shadow-olive-900/10">
                  {link.children.map((child) => (
                    <li key={child._key}>
                      <SmartLink
                        href={child.href}
                        // Po kliknutí podmenu zavřít (ztráta fokusu)
                        onClick={(event) => (event.currentTarget as HTMLElement).blur()}
                        className="block rounded-xl px-4 py-2.5 text-ink-soft transition hover:bg-olive-100 hover:text-olive-900"
                      >
                        {child.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <SmartLink
              key={link._key}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              className="rounded-full px-4 py-2 font-medium text-olive-900 transition hover:bg-olive-100 aria-[current=page]:bg-olive-100 aria-[current=page]:text-olive-950"
            >
              {link.label}
            </SmartLink>
          ),
        )}
        {cta?.href &&
          (closed && cta.href === REGISTRATION_HREF ? (
            // V hlavičce je málo místa: zůstane krátký popisek, celý text je v nápovědě
            <span title={closed} className={`${buttonStyles.disabled} ml-3`}>
              {cta.label}
              <span className="sr-only">: {closed}</span>
            </span>
          ) : (
            <SmartLink href={cta.href} className={`${buttonStyles.primary} ml-3 py-2.5`}>
              {cta.label}
            </SmartLink>
          ))}
      </nav>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="relative z-50 grid size-12 place-items-center rounded-full bg-olive-700 text-sand-50 lg:hidden"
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
        className="fixed inset-0 z-40 overflow-y-auto bg-olive-700 px-6 pt-28 pb-10 text-sand-50 lg:hidden"
      >
        <nav aria-label="Mobilní menu" className="flex flex-col gap-2">
          {links.map((link) => (
            <div key={link._key}>
              <SmartLink
                href={link.href}
                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                onClick={close}
                className="block rounded-2xl px-4 py-3 font-display text-2xl transition hover:bg-white/10 aria-[current=page]:bg-white/10"
              >
                {link.label}
              </SmartLink>
              {!!link.children?.length && (
                <ul className="mb-2 ml-4 border-l border-sand-50/20 pl-3">
                  {link.children.map((child) => (
                    <li key={child._key}>
                      <SmartLink
                        href={child.href}
                        onClick={close}
                        className="block rounded-xl px-3 py-2 text-sand-200 transition hover:bg-white/10 hover:text-sand-50"
                      >
                        {child.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {cta?.href && (
            <CtaLink href={cta.href} closed={closed} onClick={close} className={`${buttonStyles.primary} mt-6 text-lg`} disabledClassName="mt-6">
              {cta.label}
            </CtaLink>
          )}
        </nav>
      </div>
    </>
  )
}
