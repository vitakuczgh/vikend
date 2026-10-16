import type { Metadata } from 'next'

import { EventCard } from '@/components/EventCard'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { TeamGrid } from '@/components/TeamGrid'
import { formatDate, formatDateRange } from '@/lib/format'
import { toGalleryItems } from '@/lib/gallery'
import { cachedSanity } from '@/sanity/lib/live'
import { ERASMUS_PAGE_QUERY } from '@/sanity/lib/queries'
import type { ERASMUS_PAGE_QUERY_RESULT } from '@/sanity/types'
import { eventStatuses, labelFor } from '@/sanity/schemaTypes/constants'

const ids = { current: 'aktualni-projekty', hosting: 'nami-poradane', sending: 'kam-jsme-vyslali', team: 'organizatori' }

type Project = ERASMUS_PAGE_QUERY_RESULT['current'][number]

function getData() {
  return cachedSanity({ query: ERASMUS_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'Erasmus+', description: data.page?.seoDescription ?? undefined }
}

function meta(project: Project) {
  return [
    formatDateRange(project.startDate, project.endDate),
    [project.city, project.country].filter(Boolean).join(', '),
    project.ageRange?.from && project.ageRange?.to && `${project.ageRange.from}–${project.ageRange.to} let`,
    project.participants && `${project.participants} účastníků od nás`,
  ]
}

function ProjectGrid({ projects, compact = false }: { projects: Project[]; compact?: boolean }) {
  return (
    <div className={`grid gap-6 ${compact ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'}`}>
      {projects.map((project, index) => (
        <EventCard
          key={project._id}
          title={project.title}
          image={project.coverImage}
          meta={meta(project)}
          summary={project.summary}
          compact={compact}
          delay={(index % 3) * 100}
          status={compact ? null : { label: labelFor(eventStatuses, project.status ?? ''), highlight: project.status === 'open' }}
          gallery={toGalleryItems(project.gallery, project.title ?? 'Erasmus+')}
        >
          {!compact && project.costInfo && <p className="text-sm leading-relaxed text-ink-soft">{project.costInfo}</p>}
          {!!project.teamNames?.length && (
            <p className="text-sm text-ink-soft">
              <span className="font-semibold text-olive-800">Za nás:</span> {project.teamNames.filter(Boolean).join(', ')}
            </p>
          )}
          {!!project.partners?.length && (
            <p className="text-sm text-ink-soft">
              {project.partners.map((partner) => [partner.name, partner.country && `(${partner.country})`].filter(Boolean).join(' ')).join(' · ')}
            </p>
          )}
          {!compact && project.status === 'open' && (
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
              <SmartLink href="/kontakt?tema=erasmus#napiste-nam" className={buttonStyles.primary}>
                Mám zájem
              </SmartLink>
              {project.applicationDeadline && (
                <span className="text-sm text-ink-soft">Přihlášky do {formatDate(project.applicationDeadline)}</span>
              )}
            </div>
          )}
        </EventCard>
      ))}
    </div>
  )
}

export default async function ErasmusPage() {
  const { data } = await getData()
  const { page, current, hosting, sending } = data
  if (!page) return null

  const nav = [
    page.currentSection?.title && { id: ids.current, label: page.currentSection.title },
    hosting.length && page.hostingSection?.title && { id: ids.hosting, label: page.hostingSection.title },
    sending.length && page.sendingSection?.title && { id: ids.sending, label: page.sendingSection.title },
    data.team.length && page.teamSection?.title && { id: ids.team, label: page.teamSection.title },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      <PageHero hero={page.hero} />
      {Array.isArray(page.about) && page.about.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
          <Reveal className="max-w-3xl rounded-[2rem] bg-olive-700 p-7 text-sand-100 sm:p-10">
            <RichText value={page.about} className="text-lg" />
          </Reveal>
        </div>
      )}
      <SectionNav items={nav} />

      {page.currentSection?.title && (
        <Section id={ids.current} intro={page.currentSection}>
          {current.length ? (
            <ProjectGrid projects={current} />
          ) : (
            <p className="rounded-[2rem] border border-dashed border-sand-300 p-8 text-lg text-ink-soft">{page.emptyText}</p>
          )}
        </Section>
      )}

      {!!hosting.length && (
        <Section id={ids.hosting} intro={page.hostingSection} className="bg-sand-100">
          <ProjectGrid projects={hosting} compact />
        </Section>
      )}

      {!!sending.length && (
        <Section id={ids.sending} intro={page.sendingSection}>
          <ProjectGrid projects={sending} compact />
        </Section>
      )}

      {!!data.team.length && page.teamSection?.title && (
        <Section id={ids.team} intro={page.teamSection} className="bg-sand-100">
          <TeamGrid members={data.team} />
        </Section>
      )}

      {page.euNotice && (
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <p className="max-w-3xl border-t border-sand-200 pt-6 text-sm leading-relaxed text-ink-soft">{page.euNotice}</p>
        </div>
      )}
    </>
  )
}
