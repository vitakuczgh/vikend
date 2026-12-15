import { PortableText } from 'next-sanity'

import { CountUp } from '@/components/CountUp'
import { Fireflies, Squiggle, Swirl } from '@/components/Doodles'
import { Reveal } from '@/components/Reveal'
import { SanityImage } from '@/components/SanityImage'
import { DoodleField, HeroSketch } from '@/components/Sketches'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { CompassRose, SkullFlag, Waves } from '@/components/Sea'
import { TiltCard } from '@/components/TiltCard'
import { Hills, Treeline } from '@/components/Treeline'
import { cachedSanity } from '@/sanity/lib/live'
import { HOME_QUERY, SETTINGS_QUERY } from '@/sanity/lib/queries'
import type { HOME_QUERY_RESULT } from '@/sanity/types'

const toneStyles = {
  olive: { card: 'bg-olive-600 text-sand-50', button: buttonStyles.light },
  dark: { card: 'bg-olive-900 text-sand-50', button: buttonStyles.light },
  sand: { card: 'bg-sand-200 text-olive-950', button: buttonStyles.primary },
} as const

function tone(value: string | null) {
  return toneStyles[value as keyof typeof toneStyles] ?? toneStyles.olive
}

export default async function HomePage() {
  const [{ data: home }, { data: settings }] = await Promise.all([
    cachedSanity({ query: HOME_QUERY, perspective: 'published', stega: false }),
    cachedSanity({ query: SETTINGS_QUERY, perspective: 'published', stega: false }),
  ])

  const hero = home?.hero
  const highlight = home?.highlight
  const pillars = home?.pillars
  const about = home?.about
  const closing = home?.closingCta
  const heroImage = hero?.image?.asset ? hero.image : settings?.logo

  return (
    <>
      {/* Úvod */}
      {hero && (
        <section className="relative overflow-hidden">
          <HeroSketch />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-28">
            <div className="animate-rise">
              {hero.eyebrow && (
                <Eyebrow className="relative inline-block text-ochre-600">
                  {hero.eyebrow}
                  <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-ochre-500" />
                </Eyebrow>
              )}
              <h1 className="mt-3 text-5xl leading-[1.05] font-medium text-olive-900 sm:text-6xl lg:text-7xl">
                {hero.title}
              </h1>
              {hero.text && (
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">{hero.text}</p>
              )}
              <div className="mt-9 flex flex-wrap gap-3">
                {hero.primaryCta?.href && (
                  <SmartLink href={hero.primaryCta.href} className={buttonStyles.primary}>
                    {hero.primaryCta.label}
                    <Arrow />
                  </SmartLink>
                )}
                {hero.secondaryCta?.href && (
                  <SmartLink href={hero.secondaryCta.href} className={`${buttonStyles.outline} text-olive-800`}>
                    {hero.secondaryCta.label}
                  </SmartLink>
                )}
              </div>
            </div>

            {heroImage?.asset && (
              <div className="animate-rise relative mx-auto w-full max-w-md lg:max-w-none" style={{ '--delay': '120ms' } as React.CSSProperties}>
                <Swirl now className="absolute -top-8 -right-4 size-24 text-ochre-500 sm:size-28" />
                <TiltCard className="animate-float">
                  <SanityImage
                    image={heroImage}
                    width={1000}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className={
                      hero.image?.asset
                        ? 'aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl shadow-olive-900/15'
                        : 'w-full rounded-full shadow-xl shadow-olive-900/15'
                    }
                    preload
                  />
                </TiltCard>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Letošní tábor */}
      {highlight?.title && highlight.look === 'sea' ? (
        <SeaHighlight highlight={highlight} />
      ) : highlight?.title && (
        <section aria-labelledby="highlight-title">
          <Treeline seed={3} className="text-olive-700" />
          <div className="relative bg-olive-700 text-sand-100">
            <Fireflies />
            <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
              <Reveal>
                {highlight.eyebrow && <Eyebrow className="text-ochre-100">{highlight.eyebrow}</Eyebrow>}
                <h2 id="highlight-title" className="mt-2 text-4xl font-medium text-sand-50 sm:text-5xl">
                  {highlight.title}
                </h2>
                {highlight.text && (
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand-100">{highlight.text}</p>
                )}
                {highlight.cta?.href && (
                  <SmartLink href={highlight.cta.href} className={`${buttonStyles.light} mt-8`}>
                    {highlight.cta.label}
                    <Arrow />
                  </SmartLink>
                )}
              </Reveal>

              <Reveal delay={150} className="flex flex-col gap-6">
                {!!highlight.facts?.length && (
                  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-sand-50/20">
                    {highlight.facts.map((fact) => (
                      <div
                        key={fact._key}
                        className="bg-olive-700 p-5 transition-colors duration-300 hover:bg-olive-600 sm:p-6"
                      >
                        <dt className="text-sm text-sand-200">{fact.label}</dt>
                        <dd className="mt-1 font-display text-xl leading-snug text-sand-50 sm:text-2xl">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {highlight.image?.asset && (
                  <SanityImage
                    image={highlight.image}
                    width={1000}
                    aspect={16 / 10}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className="w-full rounded-3xl object-cover"
                  />
                )}
              </Reveal>
            </div>
          </div>
          <Hills className="text-olive-700" />
        </section>
      )}

      {/* Co děláme */}
      {!!pillars?.cards?.length && (
        <section aria-labelledby="pillars-title" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <DoodleField
            className="text-sand-300"
            items={[
              { kind: 'leaf', left: '62%', top: '8%', rotate: 20, size: 34 },
              { kind: 'pinecone', left: '88%', top: '14%', rotate: -15, size: 30 },
              { kind: 'star', left: '76%', top: '30%', rotate: 8, size: 22 },
              { kind: 'mushroom', left: '96%', top: '82%', rotate: 0, size: 28 },
              { kind: 'acorn', left: '1%', top: '90%', rotate: -20, size: 26 },
            ]}
          />
          <Reveal className="relative max-w-2xl">
            <Swirl className="absolute -top-6 -left-16 hidden size-12 text-ochre-500 xl:block" />
            {pillars.title && (
              <h2 id="pillars-title" className="text-4xl font-medium text-olive-900 sm:text-5xl">
                {pillars.title}
              </h2>
            )}
            {pillars.text && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{pillars.text}</p>}
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pillars.cards.map((card, index) => {
              const styles = tone(card.tone)
              return (
                <Reveal key={card._key} delay={index * 120}>
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-[2rem] transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-olive-900/20 ${index % 2 ? 'hover:rotate-[0.6deg]' : 'hover:-rotate-[0.6deg]'} ${styles.card}`}
                  >
                    {card.image?.asset && (
                      <SanityImage
                        image={card.image}
                        width={900}
                        aspect={16 / 9}
                        sizes="(min-width: 768px) 45vw, 90vw"
                        className="w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="flex flex-1 flex-col p-8 sm:p-10">
                      <h3 className="text-3xl font-medium">{card.title}</h3>
                      {card.text && <p className="mt-3 text-lg leading-relaxed opacity-90">{card.text}</p>}
                      {card.link?.href && (
                        <SmartLink
                          href={card.link.href}
                          className={`${styles.button} mt-8 self-start after:absolute after:inset-0 after:content-['']`}
                        >
                          {card.link.label}
                          <Arrow />
                        </SmartLink>
                      )}
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* O spolku */}
      {about?.title && (
        <section aria-labelledby="about-title" className="relative bg-sand-100">
          <DoodleField
            className="text-sand-300"
            items={[
              { kind: 'leaf', left: '4%', top: '12%', rotate: -30, size: 30 },
              { kind: 'star', left: '48%', top: '10%', rotate: 12, size: 20 },
              { kind: 'pinecone', left: '52%', top: '78%', rotate: 18, size: 28 },
              { kind: 'acorn', left: '93%', top: '16%', rotate: 15, size: 26 },
              { kind: 'leaf', left: '90%', top: '84%', rotate: 140, size: 32 },
            ]}
          />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-28">
            <Reveal>
              {about.eyebrow && <Eyebrow className="text-ochre-600">{about.eyebrow}</Eyebrow>}
              <h2 id="about-title" className="mt-2 text-4xl font-medium text-olive-900 sm:text-5xl">
                {about.title}
              </h2>
              {about.text && (
                <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
                  <PortableText value={about.text} />
                </div>
              )}
              {about.link?.href && (
                <SmartLink href={about.link.href} className={`${buttonStyles.outline} mt-8 text-olive-800`}>
                  {about.link.label}
                </SmartLink>
              )}
            </Reveal>
            {!!about.stats?.length && (
              <dl className="grid grid-cols-2 content-center gap-x-6 gap-y-10">
                {about.stats.map((stat, index) => (
                  <Reveal key={stat._key} delay={index * 100} className="group border-t border-sand-300 pt-4">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <CountUp
                        value={stat.value ?? ''}
                        className="block font-display text-5xl text-olive-700 transition-colors group-hover:text-ochre-600"
                      />
                      <span aria-hidden className="mt-1 block text-ink-soft">
                        {stat.label}
                      </span>
                    </dd>
                  </Reveal>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      {/* Výzva */}
      {closing?.title && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-olive-800 px-6 py-14 text-center text-sand-50 sm:px-12 lg:py-20">
            <Swirl className="absolute -top-6 -left-6 size-32 text-ochre-500/60" />
            <Swirl className="absolute -right-8 -bottom-10 size-40 -scale-x-100 text-olive-600" />
            <h2 className="relative text-4xl font-medium sm:text-5xl">{closing.title}</h2>
            {closing.text && (
              <p className="relative mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-sand-200">{closing.text}</p>
            )}
            {closing.cta?.href && (
              <SmartLink href={closing.cta.href} className={`${buttonStyles.primary} relative mt-8`}>
                {closing.cta.label}
                <Arrow />
              </SmartLink>
            )}
          </Reveal>
        </section>
      )}
    </>
  )
}

function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-display text-xl italic sm:text-2xl ${className}`}>{children}</p>
}

function Arrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="currentColor"
      className="size-5 transition-transform duration-200 group-hover:translate-x-1 group-hover/btn:translate-x-1"
    >
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.64l-3.72-3.72a.75.75 0 1 1 1.06-1.06l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06l3.72-3.72H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  )
}

type Highlight = NonNullable<NonNullable<HOME_QUERY_RESULT>['highlight']>

/** Sekce „Letošní tábor“ ve vzhledu Moře: noční moře s vlnami, údaje na cedulkách, obrázek (plakát) vpravo. */
function SeaHighlight({ highlight }: { highlight: Highlight }) {
  return (
    <section aria-labelledby="highlight-title">
      <Waves className="text-olive-900" />
      <div className="relative overflow-hidden bg-olive-900 text-sand-100">
        <Fireflies />
        <CompassRose className="sketch-spin absolute -top-16 -left-16 size-72 text-sand-50/5" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-24">
          <Reveal>
            {highlight.eyebrow && <Eyebrow className="text-ochre-100">{highlight.eyebrow}</Eyebrow>}
            <h2 id="highlight-title" className="mt-2 text-4xl font-medium text-sand-50 sm:text-6xl">
              {highlight.title}
            </h2>
            {highlight.text && <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand-200">{highlight.text}</p>}
            {!!highlight.facts?.length && (
              <dl className="mt-8 flex flex-wrap gap-3">
                {highlight.facts.map((fact, index) => (
                  <div
                    key={fact._key}
                    className={`rounded-2xl border border-dashed border-ochre-500/60 bg-olive-800/60 px-5 py-3 transition duration-300 hover:rotate-0 ${index % 2 ? 'rotate-1' : '-rotate-1'}`}
                  >
                    <dt className="text-xs font-semibold tracking-wide text-sand-200 uppercase">{fact.label}</dt>
                    <dd className="font-display text-lg text-sand-50">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {highlight.cta?.href && (
              <SmartLink href={highlight.cta.href} className={`${buttonStyles.light} mt-8`}>
                {highlight.cta.label}
                <Arrow />
              </SmartLink>
            )}
          </Reveal>
          {highlight.image?.asset && (
            <Reveal delay={150} className="relative mx-auto w-full max-w-xl">
              <SkullFlag className="absolute -top-12 -right-2 z-10 size-20 rotate-6 text-ochre-500" />
              <div className="sketch-bob">
                <TiltCard>
                  <div className="-rotate-2 rounded-lg bg-sand-50 p-2 shadow-[0_40px_70px_-25px_rgb(0_0_0/0.6)] transition duration-500 hover:rotate-0">
                    <SanityImage image={highlight.image} width={1100} sizes="(min-width: 1024px) 45vw, 90vw" className="w-full rounded-md" />
                  </div>
                </TiltCard>
              </div>
            </Reveal>
          )}
        </div>
        <Waves className="text-sand-50" />
      </div>
    </section>
  )
}
