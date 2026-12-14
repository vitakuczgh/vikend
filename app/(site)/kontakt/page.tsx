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
          <Reveal className="grid gap-5 md:grid-cols-2">
            {[contact, settings?.erasmusContact].map((item, index) =>
              item && (item.person || item.phone || item.email) ? (
                <div key={index} className="flex flex-col rounded-[2rem] bg-sand-100 p-6 sm:p-8">
                  {item.label && <h2 className="font-display text-lg text-ochre-700 italic">{item.label}</h2>}
                  {item.role && <p className="mt-3 text-sm font-semibold text-ink-soft">{item.role}</p>}
                  {item.person && <p className="font-display text-2xl text-olive-900">{item.person}</p>}
                  <div className="mt-5 flex flex-col gap-3">
                    {item.phone && (
                      <a href={`tel:${item.phone.replace(/\s/g, '')}`} className="font-display text-2xl text-olive-900 hover:text-ochre-600">
                        {item.phone}
                      </a>
                    )}
                    {item.email && (
                      <a href={`mailto:${item.email}`} className="text-lg font-semibold break-all text-olive-800 underline-offset-4 hover:text-ochre-600 hover:underline">
                        {item.email}
                      </a>
                    )}
                  </div>
                  {index === 0 && contact?.address && <p className="mt-5 whitespace-pre-line text-ink-soft">{contact.address}</p>}
                </div>
              ) : null,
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
