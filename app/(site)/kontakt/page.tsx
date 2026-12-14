import type { Metadata } from 'next'

import { Fireflies, Squiggle } from '@/components/Doodles'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { SanityImage } from '@/components/SanityImage'
import { SocialIcon } from '@/components/SocialIcon'
import { Hills, Treeline } from '@/components/Treeline'
import { cachedSanity } from '@/sanity/lib/live'
import { CONTACT_PAGE_QUERY } from '@/sanity/lib/queries'

import { ContactForm } from './ContactForm'

function getData() {
  return cachedSanity({ query: CONTACT_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'Kontakt', description: data.page?.seoDescription ?? undefined }
}

const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`

const initials = (name: string | null) =>
  (name ?? '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

function PhoneIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  )
}

function MailIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}

function PinIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export default async function ContactPage() {
  const { data } = await getData()
  const { page, settings } = data
  if (!page) return null

  const people = (settings?.contacts ?? []).filter((item): item is NonNullable<typeof item> => item !== null && !!(item.person || item.phone || item.email))
  const org = settings?.organization
  const address = settings?.contact?.address
  const location = page.location
  const hasLocation = !!(location?.lat && location?.lng)
  const mapUrl = hasLocation
    ? `https://mapy.com/cs/turisticka?x=${location!.lng}&y=${location!.lat}&z=15&source=coor&id=${location!.lng}%2C${location!.lat}&frame=1`
    : null
  const mapLink = hasLocation
    ? `https://mapy.com/cs/turisticka?x=${location!.lng}&y=${location!.lat}&z=16&source=coor&id=${location!.lng}%2C${location!.lat}`
    : null

  return (
    <>
      {page.hero?.title && (
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 text-center sm:px-6 lg:pt-20">
          {page.hero.eyebrow && (
            <p className="relative inline-block font-display text-xl text-ochre-600 italic sm:text-2xl">
              {page.hero.eyebrow}
              <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-ochre-500" />
            </p>
          )}
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl leading-[1.08] font-medium text-olive-900 sm:text-6xl">{page.hero.title}</h1>
          {page.hero.text && <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{page.hero.text}</p>}
        </section>
      )}

      {/* Kontakty z Nastavení webu na tmavém pruhu za lesem */}
      {people.length > 0 && (
        <>
          <Treeline seed={3} className="text-olive-900" />
          <section className="relative bg-olive-900 text-sand-50">
            <Fireflies />
            <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
              <div className="grid gap-6 md:grid-cols-2">
                {people.map((person, index) => (
                  <Reveal key={index} delay={index * 120} className="h-full">
                    <div className="grid h-full gap-8 rounded-[2rem] bg-olive-800/70 p-6 ring-1 ring-sand-50/10 backdrop-blur transition hover:ring-ochre-500/50 sm:grid-cols-[minmax(0,13rem)_1fr] sm:items-center sm:p-8">
                      {person.picture?.asset ? (
                        <SanityImage
                          image={person.picture}
                          width={520}
                          sizes="(min-width: 640px) 13rem, 90vw"
                          className="w-full max-w-60 -rotate-2 rounded-2xl shadow-xl shadow-olive-950/40 transition duration-300 hover:rotate-0 motion-reduce:transition-none"
                        />
                      ) : (
                        <span aria-hidden className="grid aspect-[4/5] max-w-60 place-items-center rounded-2xl bg-ochre-500 font-display text-4xl text-olive-950">
                          {initials(person.person)}
                        </span>
                      )}
                      <div>
                        {person.label && <h2 className="font-display text-3xl font-medium text-ochre-100 sm:text-4xl">{person.label}</h2>}
                        {person.role && <p className="mt-3 text-sm font-semibold tracking-wide text-sand-200 uppercase">{person.role}</p>}
                        {person.person && <p className="mt-1 font-display text-2xl">{person.person}</p>}
                        <div className="mt-6 flex flex-col gap-3 border-t border-sand-50/10 pt-6">
                          {person.phone && (
                            <a href={tel(person.phone)} className="inline-flex items-center gap-3 font-display text-2xl hover:text-ochre-100">
                              <PhoneIcon className="size-5 text-ochre-500" />
                              {person.phone}
                            </a>
                          )}
                          {person.email && (
                            <a href={`mailto:${person.email}`} className="inline-flex items-center gap-3 font-semibold break-all text-sand-100 hover:text-ochre-100">
                              <MailIcon className="size-5 shrink-0 text-ochre-500" />
                              {person.email}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-6 text-sand-200">
                <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {address && (
                    <span className="inline-flex items-center gap-2">
                      <PinIcon className="size-4 shrink-0 text-ochre-500" />
                      {address.split('\n').join(', ')}
                    </span>
                  )}
                  {org?.name && <span>{org.name}</span>}
                  {org?.ico && <span>IČO {org.ico}</span>}
                </p>
                {!!settings?.socialLinks?.length && (
                  <div className="flex flex-wrap gap-3 text-sand-100">
                    {settings.socialLinks.map((social) => (
                      <a
                        key={social._key}
                        href={social.url ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-current/20 px-4 py-2 text-sm font-semibold transition hover:border-current/50"
                      >
                        <SocialIcon platform={social.platform} className="size-4" />
                        <span className="capitalize">{social.platform}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
          <Hills className="text-olive-900" />
        </>
      )}

      {/* Formulář a mapa vedle sebe */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        {page.formSection?.title && (
          <Reveal>
            <h2 id="napiste-nam" className="scroll-mt-40 text-3xl font-medium text-olive-900 sm:text-4xl">
              {page.formSection.title}
            </h2>
            {page.formSection.text && <p className="mt-3 text-lg leading-relaxed text-ink-soft">{page.formSection.text}</p>}
            <div className="mt-8 rounded-[2rem] bg-sand-100 p-6 sm:p-8">
              <ContactForm successText={page.formSuccess} gdprText={null} />
            </div>
          </Reveal>
        )}

        {mapUrl && (
          <Reveal delay={120} className="flex flex-col">
            {page.mapSection?.title && (
              <h2 id="mapa" className="scroll-mt-40 text-3xl font-medium text-olive-900 sm:text-4xl">
                {page.mapSection.title}
              </h2>
            )}
            {page.mapSection?.text && <p className="mt-3 text-lg leading-relaxed text-ink-soft">{page.mapSection.text}</p>}
            <div className="mt-8 flex-1 overflow-hidden rounded-[2rem] border border-sand-200">
              <iframe
                src={mapUrl}
                title={page.mapSection?.title ?? 'Mapa'}
                loading="lazy"
                className="block aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-80"
              />
            </div>
            <RichText value={page.directions} className="mt-6 text-ink-soft" />
            {mapLink && (
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 self-start font-semibold text-olive-800 underline underline-offset-4 hover:text-ochre-600"
              >
                Otevřít v Mapy.com ↗
              </a>
            )}
          </Reveal>
        )}
      </section>
    </>
  )
}
