import type { Metadata } from 'next'

import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { SanityImage } from '@/components/SanityImage'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { TeamGrid } from '@/components/TeamGrid'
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
                      <span aria-hidden className="absolute top-2 -left-[calc(2.5rem+1px)] size-4 rounded-full border-4 border-sand-50 bg-ochre-500" />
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
          <TeamGrid members={team} onDark />
        </Section>
      )}
    </>
  )
}
