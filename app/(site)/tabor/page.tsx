import type { Metadata } from 'next'

import { Swirl } from '@/components/Doodles'
import { Gallery } from '@/components/Gallery'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { RichText } from '@/components/RichText'
import { SanityImage } from '@/components/SanityImage'
import { Section } from '@/components/Section'
import { SectionNav } from '@/components/SectionNav'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { TeamGrid } from '@/components/TeamGrid'
import { SeaBand, SeaFacts } from '@/components/Sea'
import { Hills, Treeline } from '@/components/Treeline'
import { toGalleryItems } from '@/lib/gallery'
import { seasonFacts } from '@/lib/season'
import { cachedSanity } from '@/sanity/lib/live'
import { CAMP_PAGE_QUERY } from '@/sanity/lib/queries'

// Kotvy sekcí (technické adresy, texty nadpisů jsou ve Studiu)
const ids = { current: 'letosni-tabor', info: 'jak-to-chodi', team: 'vedouci', packing: 'co-s-sebou', past: 'minule-rocniky' }

function getData() {
  return cachedSanity({ query: CAMP_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return { title: data.page?.hero?.title ?? 'Letní tábor', description: data.page?.seoDescription ?? undefined }
}

export default async function CampPage() {
  const { data } = await getData()
  const { page, current, past } = data
  if (!page) return null
  // Tým letošního ročníku, a když není vyplněný, všichni vedoucí tábora
  const seasonTeam = (current?.team ?? []).filter((member) => member?._id)
  const team = seasonTeam.length ? seasonTeam : data.campTeam

  const nav = [
    current && page.currentSection?.title && { id: ids.current, label: page.currentSection.title },
    page.infoBlocks?.length && page.infoSection?.title && { id: ids.info, label: page.infoSection.title },
    page.packingList?.length && page.packingSection?.title && { id: ids.packing, label: page.packingSection.title },
    team.length && page.teamSection?.title && { id: ids.team, label: page.teamSection.title },
    past.length && page.pastSection?.title && { id: ids.past, label: page.pastSection.title },
  ].filter(Boolean) as { id: string; label: string }[]

  const facts = current ? seasonFacts(current) : []
  const currentGallery = current ? toGalleryItems(current.gallery) : []

  const currentText = current && (
    <>
      <p className="font-display text-xl text-ochre-100 italic sm:text-2xl">
        {page.currentSection?.title} · {current.year}
      </p>
      <h2 id={`${ids.current}-title`} className="mt-2 text-4xl font-medium text-sand-50 sm:text-5xl">
        {current.theme ?? `Tábor ${current.year}`}
      </h2>
      {page.currentSection?.text && <p className="mt-4 text-lg text-sand-200">{page.currentSection.text}</p>}
      {current.summary && <p className="mt-5 max-w-xl text-lg leading-relaxed">{current.summary}</p>}
      <RichText value={current.description} className="mt-5 max-w-xl text-sand-100" />

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {current.registrationOpen ? (
          <SmartLink href="/tabor/prihlaska" className={`${buttonStyles.light} text-lg`}>
            Přihláška na tábor
          </SmartLink>
        ) : (
          data.closedTitle && <p className="rounded-full bg-sand-50/10 px-5 py-3 text-sand-100">{data.closedTitle}</p>
        )}
      </div>

      {!!current.documents?.length && (
        <ul className="mt-10 space-y-2">
          {current.documents.map((doc) => (
            <li key={doc._key}>
              <a
                href={doc.url ? `${doc.url}?dl=` : undefined}
                className="group flex items-center gap-3 rounded-2xl bg-sand-50/10 px-5 py-4 transition hover:bg-sand-50/20"
              >
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-ochre-500 text-xs font-bold text-sand-50 uppercase">
                  {doc.extension ?? 'pdf'}
                </span>
                <span className="flex-1 font-semibold text-sand-50">{doc.title}</span>
                {doc.size && <span className="text-sm text-sand-200">{Math.round(doc.size / 1024)} kB</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )

  return (
    <>
      <PageHero hero={page.hero} uncropped />
      <SectionNav items={nav} />

      {/* Letošní tábor: vzhled Moře (noční moře s plakátem) */}
      {current && current.look === 'sea' && (
        <div id={ids.current} className="scroll-mt-40">
          <SeaBand
            labelledBy={`${ids.current}-title`}
            image={current.coverImage}
            ship
            below={
              !!currentGallery.length && (
                <Gallery items={currentGallery} alt={`Tábor ${current.year}`} preview={4} className="grid-cols-2 sm:grid-cols-4" />
              )
            }
          >
            {currentText}
            <SeaFacts className="mt-8" facts={facts.map((fact) => ({ key: fact.label, label: fact.label, value: fact.value }))} />
          </SeaBand>
        </div>
      )}

      {/* Letošní tábor: vzhled Les */}
      {current && current.look !== 'sea' && (
        <div id={ids.current} className="scroll-mt-40">
          <Treeline seed={5} className="text-olive-700" />
          <section aria-labelledby={`${ids.current}-title`} className="bg-olive-700 text-sand-100">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
              <Reveal>{currentText}</Reveal>

              <Reveal delay={150} className="flex flex-col gap-6">
                {!!facts.length && (
                  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-sand-50/20">
                    {facts.map((fact) => (
                      <div key={fact.label} className="bg-olive-700 p-5 transition-colors hover:bg-olive-600 sm:p-6">
                        <dt className="text-sm text-sand-200">{fact.label}</dt>
                        <dd className="mt-1 font-display text-xl leading-snug text-sand-50 sm:text-2xl">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {current.coverImage?.asset && (
                  <SanityImage
                    image={current.coverImage}
                    width={1000}
                    aspect={16 / 10}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className="w-full rounded-3xl object-cover"
                  />
                )}
                {!!currentGallery.length && <Gallery items={currentGallery} alt={`Tábor ${current.year}`} preview={4} className="grid-cols-2 sm:grid-cols-4" />}
              </Reveal>
            </div>
          </section>
          <Hills className="text-olive-700" />
        </div>
      )}

      {/* Jak to u nás chodí */}
      {!!page.infoBlocks?.length && (
        <Section id={ids.info} intro={page.infoSection}>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {page.infoBlocks.map((block, index) => (
              <Reveal
                key={block._key}
                delay={(index % 3) * 100}
                as="article"
                className="group flex flex-col overflow-hidden rounded-[2rem] bg-sand-100 transition duration-300 hover:-translate-y-1"
              >
                {block.image?.asset && (
                  <SanityImage image={block.image} width={700} aspect={16 / 10} sizes="(min-width: 1024px) 30vw, 90vw" className="w-full object-cover" />
                )}
                <div className="flex-1 p-7">
                  <h3 className="text-2xl font-medium text-olive-900">{block.title}</h3>
                  <RichText value={block.text} className="mt-3 text-ink-soft" />
                </div>
              </Reveal>
            ))}
          </div>
          {!!page.baseGallery?.length && (
            <Gallery items={toGalleryItems(page.baseGallery)} alt="Táborový areál" className="mt-8 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7" />
          )}
        </Section>
      )}

      {/* Co s sebou */}
      {!!page.packingList?.length && (
        <Section id={ids.packing} intro={page.packingSection} className="bg-sand-100">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {page.packingList.map((group, index) => (
              <Reveal key={group._key} delay={index * 100} className="rounded-[2rem] bg-sand-50 p-7">
                <h3 className="text-xl font-medium text-olive-900">{group.title}</h3>
                <ul className="mt-4 space-y-2">
                  {group.items?.map((item) => (
                    <li key={item} className="flex gap-2.5 text-ink-soft">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ochre-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          {page.packingNote && (
            <Reveal className="relative mt-8 max-w-3xl rounded-[2rem] bg-olive-700 p-7 text-sand-100">
              <Swirl className="absolute -top-5 -right-5 size-14 text-ochre-500" />
              <p className="leading-relaxed">{page.packingNote}</p>
            </Reveal>
          )}
        </Section>
      )}

      {/* Vedoucí */}
      {!!team.length && page.teamSection?.title && (
        <Section id={ids.team} intro={page.teamSection}>
          <TeamGrid members={team} onDark />
        </Section>
      )}

      {/* Minulé ročníky */}
      {!!past.length && (
        <Section id={ids.past} intro={page.pastSection} className="bg-sand-100">
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {past.map((season, index) => {
              const gallery = toGalleryItems(season.gallery)
              const cancelled = season.status === 'cancelled'
              return (
                <Reveal
                  key={season._id}
                  as="li"
                  delay={(index % 3) * 80}
                  className={`flex flex-col gap-3 rounded-3xl p-3 transition duration-300 hover:-translate-y-1 ${
                    gallery.length ? 'bg-sand-50' : 'border border-sand-300'
                  } ${cancelled ? 'opacity-60' : ''}`}
                >
                  {gallery.length > 0 && (
                    <Gallery
                      items={gallery}
                      alt={`Tábor ${season.year}${season.theme ? `: ${season.theme}` : ''}`}
                      preview={1}
                      className="grid-cols-1"
                    />
                  )}
                  <div className="flex flex-col gap-0.5 px-1 pb-1">
                    <span className="font-display text-2xl text-ochre-600 tabular-nums">{season.year}</span>
                    <span className="font-display text-base leading-snug text-olive-900">
                      {season.theme ?? season.summary}
                    </span>
                  </div>
                </Reveal>
              )
            })}
          </ol>
        </Section>
      )}
    </>
  )
}
