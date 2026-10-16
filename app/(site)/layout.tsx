import type { Metadata } from 'next'

import { SiteFooter } from '@/components/SiteFooter'
import { ScrollHelpers } from '@/components/ScrollHelpers'
import { SiteHeader } from '@/components/SiteHeader'
import { urlFor } from '@/sanity/lib/image'
import { SanityLive, cachedSanity } from '@/sanity/lib/live'
import { SETTINGS_QUERY } from '@/sanity/lib/queries'

function getSettings() {
  return cachedSanity({ query: SETTINGS_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await getSettings()
  const title = settings?.title ?? undefined
  const ogImage = settings?.logo?.asset
    ? urlFor({ asset: settings.logo.asset }).width(1200).height(630).fit('fill').bg('fbf7ee').url()
    : undefined

  return {
    title: title ? { default: title, template: `%s | ${title}` } : undefined,
    description: settings?.description ?? undefined,
    openGraph: {
      siteName: title,
      locale: 'cs_CZ',
      type: 'website',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { data: settings } = await getSettings()

  return (
    <>
      <a
        href="#obsah"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-olive-800 focus:px-5 focus:py-3 focus:text-sand-50"
      >
        {/* Text pro čtečky obrazovky, ne obsah stránky */}
        Přeskočit na obsah
      </a>
      <SiteHeader settings={settings} />
      <main id="obsah" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <ScrollHelpers />
      <SanityLive includeDrafts={false} />
    </>
  )
}
