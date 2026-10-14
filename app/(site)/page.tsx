import { PortableText } from 'next-sanity'

import { SanityImage } from '@/components/SanityImage'
import { SmartLink, buttonStyles } from '@/components/SmartLink'
import { Hills, Treeline } from '@/components/Treeline'
import { cachedSanity } from '@/sanity/lib/live'
import { HOME_QUERY, SETTINGS_QUERY } from '@/sanity/lib/queries'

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
        <section>
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-28">
            <div>
              {hero.eyebrow && <Eyebrow className="text-ochre-600">{hero.eyebrow}</Eyebrow>}
              <h1 className="mt-3 text-5xl leading-[1.05] font-medium text-olive-900 sm:text-6xl lg:text-7xl">
                {hero.title}
              </h1>
              {hero.text && <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">{hero.text}</p>}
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
              <div className="mx-auto w-full max-w-md lg:max-w-none">
                <SanityImage
                  image={heroImage}
                  width={1000}
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className={
                    hero.image?.asset
                      ? 'aspect-[4/5] w-full rounded-[2rem] object-cover'
                      : 'w-full rounded-full shadow-xl shadow-olive-900/15'
                  }
                  preload
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Letošní tábor */}
      {highlight?.title && (
        <section aria-labelledby="highlight-title">
          <Treeline className="text-olive-700" />
          <div className="bg-olive-700 text-sand-100">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
              <div>
                {highlight.eyebrow && <Eyebrow className="text-ochre-100">{highlight.eyebrow}</Eyebrow>}
                <h2 id="highlight-title" className="mt-2 text-4xl font-medium text-sand-50 sm:text-5xl">
                  {highlight.title}
                </h2>
                {highlight.text && <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand-100">{highlight.text}</p>}
                {highlight.cta?.href && (
                  <SmartLink href={highlight.cta.href} className={`${buttonStyles.light} mt-8`}>
                    {highlight.cta.label}
                    <Arrow />
                  </SmartLink>
                )}
              </div>

              <div className="flex flex-col gap-6">
                {!!highlight.facts?.length && (
                  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-sand-50/20">
                    {highlight.facts.map((fact) => (
                      <div key={fact._key} className="bg-olive-700 p-5 sm:p-6">
                        <dt className="text-sm text-sand-200">{fact.label}</dt>
                        <dd className="mt-1 font-display text-xl leading-snug text-sand-50 sm:text-2xl">{fact.value}</dd>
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
              </div>
            </div>
          </div>
          <Hills className="text-olive-700" />
        </section>
      )}

      {/* Co děláme */}
      {!!pillars?.cards?.length && (
        <section aria-labelledby="pillars-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-2xl">
            {pillars.title && (
              <h2 id="pillars-title" className="text-4xl font-medium text-olive-900 sm:text-5xl">
                {pillars.title}
              </h2>
            )}
            {pillars.text && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{pillars.text}</p>}
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {pillars.cards.map((card) => {
              const styles = tone(card.tone)
              return (
                <article
                  key={card._key}
                  className={`group relative flex flex-col overflow-hidden rounded-[2rem] ${styles.card}`}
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
              )
            })}
          </div>
        </section>
      )}

      {/* O spolku */}
      {about?.title && (
        <section aria-labelledby="about-title" className="bg-sand-100">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-28">
            <div>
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
            </div>
            {!!about.stats?.length && (
              <dl className="grid grid-cols-2 content-center gap-x-6 gap-y-10">
                {about.stats.map((stat) => (
                  <div key={stat._key} className="border-t border-sand-300 pt-4">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <span className="block font-display text-5xl text-olive-700">{stat.value}</span>
                      <span aria-hidden className="mt-1 block text-ink-soft">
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
          <div className="rounded-[2rem] bg-olive-800 px-6 py-14 text-center text-sand-50 sm:px-12 lg:py-20">
            <h2 className="text-4xl font-medium sm:text-5xl">{closing.title}</h2>
            {closing.text && (
              <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-sand-200">{closing.text}</p>
            )}
            {closing.cta?.href && (
              <SmartLink href={closing.cta.href} className={`${buttonStyles.primary} mt-8`}>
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

function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-display text-xl italic sm:text-2xl ${className}`}>{children}</p>
}

function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-5">
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.64l-3.72-3.72a.75.75 0 1 1 1.06-1.06l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06l3.72-3.72H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  )
}
