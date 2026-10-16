import type { Metadata } from 'next'

import { EventCard } from '@/components/EventCard'
import { PageHero } from '@/components/PageHero'
import { RichText } from '@/components/RichText'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { TeamGrid } from '@/components/TeamGrid'
import { formatDateRange, formatPrice } from '@/lib/format'
import { toGalleryItems } from '@/lib/gallery'
import { cachedSanity } from '@/sanity/lib/live'
import { ADULTS_PAGE_QUERY } from '@/sanity/lib/queries'
import type { ADULTS_PAGE_QUERY_RESULT } from '@/sanity/types'
import { eventStatuses, labelFor } from '@/sanity/schemaTypes/constants'

const ids = { retreat: 'novorocni-retreaty', camp: 'tabory-pro-dospele', team: 'organizatori' }

type AdultEvent = ADULTS_PAGE_QUERY_RESULT['events'][number]

function getData() {
  return cachedSanity({ query: ADULTS_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'Akce pro dospělé', description: data.page?.seoDescription ?? undefined }
}

const upcoming = (event: AdultEvent) => ['planned', 'open', 'full'].includes(event.status ?? '')

function KindSection({
  id,
  intro,
  events,
  emptyText,
  className,
}: {
  id: string
  intro: { title?: string | null; text?: string | null } | null | undefined
  events: AdultEvent[]
  emptyText: string | null
  className?: string
}) {
  const next = events.filter(upcoming).reverse() // nejbližší první
  const past = events.filter((event) => event.status === 'finished')

  return (
    <Section id={id} intro={intro} className={className}>
      {next.length ? (
        <div className="grid gap-6 md:grid-cols-2">
          {next.map((event, index) => (
            <EventCard
              key={event._id}
              title={event.title}
              image={event.coverImage}
              delay={index * 100}
              status={{ label: labelFor(eventStatuses, event.status ?? ''), highlight: event.status === 'open' }}
              meta={[
                formatDateRange(event.startDate, event.endDate),
                event.place,
                event.price && formatPrice(event.price),
                event.capacity && `${event.capacity} míst`,
              ]}
              summary={event.summary}
            >
              <RichText value={event.description} className="text-ink-soft" />
              {event.priceNote && <p className="text-sm text-ink-soft">{event.priceNote}</p>}
              {!!event.teamNames?.length && (
                <p className="text-sm text-ink-soft">
                  <span className="font-semibold text-olive-800">Organizují:</span> {event.teamNames.filter(Boolean).join(', ')}
                </p>
              )}
              {event.status === 'open' && (
                <SmartLink href="/kontakt?tema=dospeli#napiste-nam" className={`${buttonStyles.primary} mt-auto self-start`}>
                  Mám zájem
                </SmartLink>
              )}
            </EventCard>
          ))}
        </div>
      ) : (
        emptyText && <p className="rounded-[2rem] border border-dashed border-sand-300 p-8 text-lg text-ink-soft">{emptyText}</p>
      )}

      {!!past.length && (
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {past.map((event, index) => (
            <EventCard
              key={event._id}
              compact
              delay={(index % 3) * 80}
              title={event.title}
              meta={[formatDateRange(event.startDate, event.endDate), event.place]}
              summary={event.summary}
              gallery={toGalleryItems(event.gallery, event.title ?? '')}
            />
          ))}
        </div>
      )}
    </Section>
  )
}

export default async function AdultsPage() {
  const { data } = await getData()
  const { page, events } = data
  if (!page) return null

  const nav = [
    page.retreatSection?.title && { id: ids.retreat, label: page.retreatSection.title },
    page.campSection?.title && { id: ids.camp, label: page.campSection.title },
    data.team.length && page.teamSection?.title && { id: ids.team, label: page.teamSection.title },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      <PageHero hero={page.hero} />
      <SectionNav items={nav} />
      {page.retreatSection?.title && (
        <KindSection
          id={ids.retreat}
          intro={page.retreatSection}
          events={events.filter((event) => event.kind === 'retreat')}
          emptyText={page.emptyText}
        />
      )}
      {page.campSection?.title && (
        <KindSection
          id={ids.camp}
          intro={page.campSection}
          events={events.filter((event) => event.kind === 'camp')}
          emptyText={page.emptyText}
          className="bg-sand-100"
        />
      )}
      {!!data.team.length && page.teamSection?.title && (
        <Section id={ids.team} intro={page.teamSection}>
          <TeamGrid members={data.team} onDark />
        </Section>
      )}
    </>
  )
}
