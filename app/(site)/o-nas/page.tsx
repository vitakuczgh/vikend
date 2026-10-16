import type { Metadata } from 'next'

import { Swirl } from '@/components/Doodles'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { SanityImage } from '@/components/SanityImage'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { TiltCard } from '@/components/TiltCard'
import { cachedSanity } from '@/sanity/lib/live'
import { ABOUT_PAGE_QUERY } from '@/sanity/lib/queries'

const ids = { story: 'nas-pribeh', team: 'nas-tym' }

function getData() {
  return cachedSanity({ query: ABOUT_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'O nás', description: data.page?.seoDescription ?? undefined }
}

const initials = (name: string | null) =>
  (name ?? '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export default async function AboutPage() {
  const { data } = await getData()
  const { page, team } = data
  if (!page) return null

  const nav = [
    page.storySection?.title && { id: ids.story, label: page.storySection.title },
    team.length && page.teamSection?.title && { id: ids.team, label: page.teamSection.title },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      <PageHero hero={page.hero} />
      <SectionNav items={nav} />

      {page.storySection?.title && (
        <Section id={ids.story} intro={page.storySection}>
          <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
            <Reveal>
              <RichText value={page.story} className="text-lg text-ink-soft" />
            </Reveal>
            <Reveal delay={150} className="flex flex-col gap-8">
              {page.storyImage?.asset && (
                <SanityImage
                  image={page.storyImage}
                  width={900}
                  aspect={4 / 3}
                  sizes="(min-width: 1024px) 35vw, 90vw"
                  className="w-full rounded-[2rem] object-cover"
                />
              )}
              {!!page.milestones?.length && (
                <ol className="relative space-y-6 border-l-2 border-sand-300 pl-8">
                  {page.milestones.map((milestone) => (
                    <li key={milestone._key} className="relative">
                      <span aria-hidden className="absolute top-2 -left-[41px] size-4 rounded-full border-4 border-sand-50 bg-ochre-500" />
                      <p className="font-display text-3xl text-ochre-600">{milestone.year}</p>
                      <p className="mt-1 text-ink-soft">{milestone.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Reveal>
          </div>
        </Section>
      )}

      {!!team.length && (
        <Section id={ids.team} intro={page.teamSection} className="relative bg-sand-100">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member._id} as="li" delay={(index % 4) * 80}>
                <TiltCard max={4} className="h-full">
                  <article className="flex h-full flex-col rounded-[2rem] bg-sand-50 p-6">
                    <div className="flex items-center gap-4">
                      {member.photo?.asset ? (
                        <SanityImage
                          image={member.photo}
                          width={240}
                          aspect={1}
                          sizes="96px"
                          className="size-20 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="grid size-20 shrink-0 place-items-center rounded-full bg-olive-600 font-display text-2xl text-sand-50"
                        >
                          {initials(member.name)}
                        </span>
                      )}
                      <div>
                        <h3 className="text-xl leading-tight font-medium text-olive-900">{member.name}</h3>
                        {member.nickname && <p className="font-display text-ochre-600 italic">{member.nickname}</p>}
                        {member.role && <p className="mt-1 text-sm text-ink-soft">{member.role}</p>}
                      </div>
                    </div>
                    {member.quote && (
                      <blockquote className="relative mt-5 border-t border-sand-200 pt-5 leading-relaxed text-ink-soft">
                        <Swirl className="absolute -top-3 right-0 size-6 bg-sand-50 text-ochre-500" />„{member.quote}“
                      </blockquote>
                    )}
                  </article>
                </TiltCard>
              </Reveal>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}
