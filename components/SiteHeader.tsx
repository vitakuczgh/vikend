import Link from 'next/link'

import type { SETTINGS_QUERY_RESULT } from '@/sanity/types'

import { SanityImage } from './SanityImage'
import { SiteNav } from './SiteNav'

export function SiteHeader({ settings }: { settings: SETTINGS_QUERY_RESULT }) {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200">
      {/* Rozmazané pozadí ve vlastní vrstvě: backdrop-filter na samotné hlavičce
          by uvěznil fixed mobilní menu uvnitř hlavičky */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-sand-50/90 backdrop-blur-md" />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          {settings?.logo?.asset && (
            <SanityImage
              image={settings.logo}
              width={160}
              sizes="64px"
              className="size-14 rounded-full transition duration-500 ease-out group-hover:-rotate-12 sm:size-16"
              preload
            />
          )}
          <span className="flex flex-col leading-tight">
            <span className="font-display text-xl font-semibold text-olive-900">{settings?.title}</span>
            {settings?.tagline && (
              <span className="hidden text-sm text-ink-soft sm:block">{settings.tagline}</span>
            )}
          </span>
        </Link>
        <SiteNav links={settings?.mainNavigation ?? []} cta={settings?.headerCta ?? null} closed={settings?.registrationClosed ?? null} />
      </div>
    </header>
  )
}
