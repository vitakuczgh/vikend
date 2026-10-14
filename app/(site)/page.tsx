import { PortableText } from 'next-sanity'

import { SanityImage } from '@/components/SanityImage'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { Hills, Treeline } from '@/components/Treeline'
import { cachedSanity } from '@/sanity/lib/live'
import { HOME_QUERY, SETTINGS_QUERY } from '@/sanity/lib/queries'

const toneStyles = {
  forest: 'bg-forest-900 text-canvas-50',
  ember: 'bg-ember-600 text-canvas-50',
  teal: 'bg-teal-600 text-canvas-50',
} as const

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
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20 lg:pb-28">
            <div>
              {hero.eyebrow && <p className="font-hand text-3xl text-ember-600 sm:text-4xl">{hero.eyebrow}</p>}
              <h1 className="mt-2 text-5xl leading-[1.02] font-semibold text-forest-900 sm:text-6xl lg:text-7xl">
                {hero.title}
              </h1>
              {hero.text && <p className="mt-6 max-w-xl text-lg text-ink-soft sm:text-xl">{hero.text}</p>}
              <div className="mt-9 flex flex-wrap gap-4">
                {hero.primaryCta?.href && (
                  <SmartLink href={hero.primaryCta.href} className={`${buttonStyles.primary} text-lg`}>
                    {hero.primaryCta.label}
                    <Arrow />
                  </SmartLink>
                )}
                {hero.secondaryCta?.href && (
                  <SmartLink href={hero.secondaryCta.href} className={`${buttonStyles.outline} text-lg text-forest-900`}>
                    {hero.secondaryCta.label}
                  </SmartLink>
                )}
              </div>
            </div>

            {heroImage?.asset && (
              <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                {/* Dekorace kolem obrázku: slunce, borůvky a pampeliška z loga */}
                <span aria-hidden className="absolute -top-6 -right-2 size-24 rounded-full bg-sun-400/80 blur-[2px] sm:size-32" />
                <span aria-hidden className="absolute bottom-6 -left-4 size-16 rounded-full bg-berry-500/70" />
                <span aria-hidden className="absolute -bottom-4 left-14 size-8 rounded-full bg-teal-600/80" />
                <div className="relative rotate-2 transition duration-500 hover:rotate-0">
                  <SanityImage
                    image={heroImage}
                    width={1000}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className={
                      hero.image?.asset
                        ? 'aspect-[4/5] w-full rounded-[var(--radius-blob)] object-cover shadow-2xl shadow-forest-900/25'
                        : 'w-full rounded-full shadow-2xl shadow-forest-900/30'
                    }
                    preload
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Letošní tábor */}
      {highlight?.title && (
        <section aria-labelledby="highlight-title">
          <Treeline className="text-forest-900" />
          <div className="bg-forest-900 text-canvas-100">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:py-24">
              <div>
                {highlight.eyebrow && <p className="font-hand text-3xl text-sun-400">{highlight.eyebrow}</p>}
                <h2 id="highlight-title" className="mt-1 text-4xl font-semibold text-canvas-50 sm:text-5xl">
                  {highlight.title}
                </h2>
                {highlight.text && <p className="mt-5 max-w-xl text-lg text-canvas-200">{highlight.text}</p>}
                {highlight.cta?.href && (
                  <SmartLink href={highlight.cta.href} className={`${buttonStyles.primary} mt-8 text-lg`}>
                    {highlight.cta.label}
                    <Arrow />
                  </SmartLink>
                )}
              </div>

              <div className="flex flex-col gap-6">
                {!!highlight.facts?.length && (
                  <dl className="grid grid-cols-2 gap-3 sm:gap-4">
                    {highlight.facts.map((fact, index) => (
                      <div
                        key={fact._key}
                        className={`rounded-3xl p-5 transition duration-300 hover:-translate-y-1 ${
                          index % 4 === 0
                            ? 'bg-sun-400 text-forest-950'
                            : index % 4 === 1
                              ? 'bg-moss-500 text-canvas-50'
                              : index % 4 === 2
                                ? 'bg-canvas-100 text-forest-950'
                                : 'bg-ember-500 text-canvas-50'
                        }`}
                      >
                        <dt className="text-sm font-bold tracking-wide uppercase opacity-80">{fact.label}</dt>
                        <dd className="mt-1 font-display text-xl leading-snug font-semibold sm:text-2xl">{fact.value}</dd>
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
                    className="w-full rounded-[var(--radius-blob)] object-cover"
                  />
                )}
              </div>
            </div>
          </div>
          <Hills className="text-forest-900" />
        </section>
      )}

      {/* Co děláme */}
      {!!pillars?.cards?.length && (
        <section aria-labelledby="pillars-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-2xl">
            {pillars.title && (
              <h2 id="pillars-title" className="text-4xl font-semibold text-forest-900 sm:text-5xl">
                {pillars.title}
              </h2>
            )}
            {pillars.text && <p className="mt-4 text-lg text-ink-soft">{pillars.text}</p>}
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {pillars.cards.map((card, index) => (
              <article
                key={card._key}
                className={`group relative flex flex-col overflow-hidden rounded-[var(--radius-blob)] ${
                  toneStyles[(card.tone as keyof typeof toneStyles) ?? 'forest'] ?? toneStyles.forest
                } ${index % 2 ? 'md:translate-y-10' : ''}`}
              >
                {card.image?.asset && (
                  <SanityImage
                    image={card.image}
                    width={900}
                    aspect={16 / 9}
                    sizes="(min-width: 768px) 45vw, 90vw"
                    className="w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="grain flex flex-1 flex-col p-8 sm:p-10">
                  <h3 className="text-3xl font-semibold">{card.title}</h3>
                  {card.text && <p className="mt-3 text-lg opacity-90">{card.text}</p>}
                  {card.link?.href && (
                    <SmartLink
                      href={card.link.href}
                      className={`${buttonStyles.light} mt-8 self-start after:absolute after:inset-0 after:content-['']`}
                    >
                      {card.link.label}
                      <Arrow />
                    </SmartLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* O spolku */}
      {about?.title && (
        <section aria-labelledby="about-title" className="bg-moss-100">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-28">
            <div>
              {about.eyebrow && <p className="font-hand text-3xl text-ember-600">{about.eyebrow}</p>}
              <h2 id="about-title" className="mt-1 text-4xl font-semibold text-forest-900 sm:text-5xl">
                {about.title}
              </h2>
              {about.text && (
                <div className="mt-6 space-y-4 text-lg text-ink-soft">
                  <PortableText value={about.text} />
                </div>
              )}
              {about.link?.href && (
                <SmartLink href={about.link.href} className={`${buttonStyles.outline} mt-8 text-forest-900`}>
                  {about.link.label}
                </SmartLink>
              )}
            </div>
            {!!about.stats?.length && (
              <dl className="grid content-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {about.stats.map((stat) => (
                  <div key={stat._key} className="rounded-3xl bg-canvas-50 p-6 shadow-[0_4px_0_var(--color-moss-300)]">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="block font-display text-5xl font-semibold text-ember-600">{stat.value}</span>
                      <span aria-hidden className="mt-1 block font-semibold text-forest-900">
                        {stat.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      {/* Výzva */}
      {closing?.title && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="grain relative overflow-hidden rounded-[var(--radius-blob)] bg-ember-600 px-6 py-14 text-center text-canvas-50 sm:px-12">
            <span aria-hidden className="absolute -top-10 -left-10 size-40 rounded-full bg-sun-400/30" />
            <span aria-hidden className="absolute -right-8 -bottom-12 size-48 rounded-full bg-ember-700/50" />
            <h2 className="relative text-4xl font-semibold sm:text-5xl">{closing.title}</h2>
            {closing.text && <p className="relative mx-auto mt-4 max-w-2xl text-lg text-ember-100">{closing.text}</p>}
            {closing.cta?.href && (
              <SmartLink href={closing.cta.href} className={`${buttonStyles.light} relative mt-8 text-lg`}>
                {closing.cta.label}
                <Arrow />
              </SmartLink>
            )}
          </div>
        </section>
      )}
    </>
  )
}

function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-5 transition group-hover:translate-x-0.5">
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.64l-3.72-3.72a.75.75 0 1 1 1.06-1.06l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06l3.72-3.72H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  )
}
