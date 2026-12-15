import { Squiggle } from './Doodles'
import { SanityImage, type SanityImageValue } from './SanityImage'
import { DoodleField } from './Sketches'

type Props = {
  hero: { eyebrow?: string | null; title?: string | null; text?: string | null; image?: SanityImageValue } | null | undefined
  /** Obrázek v původním poměru stran (např. plakát), bez ořezu na 4:3 */
  uncropped?: boolean
}

/** Úvod podstránky: nadtitulek s podtržením, velký nadpis, text a volitelný obrázek. */
export function PageHero({ hero, uncropped }: Props) {
  if (!hero?.title) return null
  const hasImage = !!hero.image?.asset

  return (
    <section className="relative overflow-hidden">
      <DoodleField
        className="text-sand-300"
        items={[
          { kind: 'leaf', left: '88%', top: '16%', rotate: 25, size: 34 },
          { kind: 'star', left: '94%', top: '70%', rotate: -10, size: 22 },
          { kind: 'pinecone', left: '2%', top: '72%', rotate: -18, size: 28 },
        ]}
      />
      <div
        className={`relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-14 pb-12 sm:px-6 lg:pt-20 lg:pb-16 ${hasImage ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}
      >
        <div className="animate-rise max-w-3xl">
          {hero.eyebrow && (
            <p className="relative inline-block font-display text-xl text-ochre-600 italic sm:text-2xl">
              {hero.eyebrow}
              <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-ochre-500" />
            </p>
          )}
          <h1 className="mt-3 text-4xl leading-[1.08] font-medium text-olive-900 sm:text-6xl">{hero.title}</h1>
          {hero.text && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{hero.text}</p>}
        </div>
        {hasImage && (
          <div className="animate-rise" style={{ '--delay': '120ms' } as React.CSSProperties}>
            <SanityImage
              image={hero.image}
              width={1000}
              aspect={uncropped ? undefined : 4 / 3}
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="w-full rounded-[2rem] object-cover"
              preload
            />
          </div>
        )}
      </div>
    </section>
  )
}
