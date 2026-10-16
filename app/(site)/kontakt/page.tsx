import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { SocialIcon } from '@/components/SocialIcon'
import { cachedSanity } from '@/sanity/lib/live'
import { CONTACT_PAGE_QUERY } from '@/sanity/lib/queries'

import { ContactForm } from './ContactForm'

const ids = { form: 'napiste-nam', map: 'mapa' }

function getData() {
  return cachedSanity({ query: CONTACT_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'Kontakt', description: data.page?.seoDescription ?? undefined }
}

export default async function ContactPage() {
  const { data } = await getData()
  const { page, settings } = data
  if (!page) return null

  const contact = settings?.contact
  const org = settings?.organization
  const location = page.location
  const mapUrl =
    location?.lat && location?.lng
      ? `https://mapy.com/cs/turisticka?x=${location.lng}&y=${location.lat}&z=15&source=coor&id=${location.lng}%2C${location.lat}&frame=1`
      : null
  const mapLink = location?.lat && location?.lng ? `https://mapy.com/cs/turisticka?x=${location.lng}&y=${location.lat}&z=16&source=coor&id=${location.lng}%2C${location.lat}` : null

  const nav = [
    page.formSection?.title && { id: ids.form, label: page.formSection.title },
    mapUrl && page.mapSection?.title && { id: ids.map, label: page.mapSection.title },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      <PageHero hero={page.hero} />

      {/* Kontaktní údaje ze Nastavení webu */}
      {contact && (
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          <Reveal className="grid gap-px overflow-hidden rounded-[2rem] bg-sand-300/60 sm:grid-cols-2 lg:grid-cols-4">
            {contact.person && (
              <div className="bg-sand-100 p-6">
                <p className="font-display text-xl text-olive-900">{contact.person}</p>
              </div>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="group bg-sand-100 p-6 transition hover:bg-olive-100">
                <p className="font-display text-2xl text-olive-900 group-hover:text-olive-700">{contact.phone}</p>
                {contact.phoneNote && <p className="mt-1 text-sm text-ink-soft">{contact.phoneNote}</p>}
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="group bg-sand-100 p-6 transition hover:bg-olive-100">
                <p className="font-display text-xl break-all text-olive-900 group-hover:text-olive-700">{contact.email}</p>
              </a>
            )}
            {contact.address && (
              <div className="bg-sand-100 p-6">
                <p className="whitespace-pre-line text-ink-soft">{contact.address}</p>
              </div>
            )}
          </Reveal>
          {(org || settings?.socialLinks?.length) && (
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 px-2 text-sm text-ink-soft">
              {org?.name && <span>{org.name}</span>}
              {org?.ico && <span>IČO {org.ico}</span>}
              {org?.bankAccount && <span>Č. ú. {org.bankAccount}</span>}
              {settings?.socialLinks?.map((social) => (
                <a
                  key={social._key}
                  href={social.url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-olive-800 hover:text-ochre-600"
                >
                  <SocialIcon platform={social.platform} className="size-4" />
                  <span className="capitalize">{social.platform}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      <SectionNav items={nav} />

      {page.formSection?.title && (
        <Section id={ids.form} intro={page.formSection} className="bg-sand-100">
          <div className="max-w-3xl">
            <ContactForm successText={page.formSuccess} gdprText={null} />
          </div>
        </Section>
      )}

      {mapUrl && page.mapSection?.title && (
        <Section id={ids.map} intro={page.mapSection}>
          <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
            <Reveal className="overflow-hidden rounded-[2rem] border border-sand-200 bg-sand-100">
              <iframe
                src={mapUrl}
                title={page.mapSection.title}
                loading="lazy"
                className="block aspect-[4/3] w-full sm:aspect-[16/9]"
              />
            </Reveal>
            <Reveal delay={150} className="flex flex-col gap-5">
              <RichText value={page.directions} className="text-ink-soft" />
              {mapLink && (
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start font-semibold text-olive-800 underline underline-offset-4 hover:text-ochre-600"
                >
                  Otevřít v Mapy.com ↗
                </a>
              )}
            </Reveal>
          </div>
        </Section>
      )}
    </>
  )
}
