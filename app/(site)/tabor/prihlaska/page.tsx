import type { Metadata } from 'next'

import { Squiggle } from '@/components/Doodles'
import { DoodleField } from '@/components/Sketches'
import { formatDate, formatDateRange, formatPrice } from '@/lib/format'
import { cachedSanity } from '@/sanity/lib/live'
import { CAMP_REGISTRATION_PAGE_QUERY } from '@/sanity/lib/queries'

import { RegistrationForm } from './RegistrationForm'

function getData() {
  return cachedSanity({ query: CAMP_REGISTRATION_PAGE_QUERY, perspective: 'published', stega: false })
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getData()
  return {
    title: data.season ? `Přihláška na tábor ${data.season.year}` : 'Přihláška na tábor',
    description: data.season?.summary ?? undefined,
  }
}

export default async function CampRegistrationPage() {
  const { data } = await getData()
  const { season, settings } = data
  const form = settings?.registrationForm

  if (!season) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-4xl font-medium text-olive-900 sm:text-5xl">{form?.closedTitle}</h1>
        {form?.closedText && <p className="mt-5 text-lg leading-relaxed text-ink-soft">{form.closedText}</p>}
        {(settings?.contactEmail || settings?.contactPhone) && (
          <p className="mt-8 text-ink-soft">
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-olive-800 underline underline-offset-4">
                {settings.contactEmail}
              </a>
            )}
            {settings.contactEmail && settings.contactPhone && ' · '}
            {settings.contactPhone && (
              <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`} className="font-semibold text-olive-800">
                {settings.contactPhone}
              </a>
            )}
          </p>
        )}
      </section>
    )
  }

  const pricing = season.pricing
  const facts = [
    { label: 'Termín', value: formatDateRange(season.startDate, season.endDate) },
    { label: 'Místo', value: season.place },
    {
      label: 'Věk',
      value: season.ageRange?.from && season.ageRange?.to ? `${season.ageRange.from}–${season.ageRange.to} let` : null,
    },
    {
      label: 'Cena',
      value: pricing?.earlyPrice && pricing.earlyPriceUntil
        ? `${formatPrice(pricing.earlyPrice)} do ${formatDate(pricing.earlyPriceUntil)}, poté ${formatPrice(pricing.price ?? 0)}`
        : pricing?.price
          ? formatPrice(pricing.price)
          : null,
    },
  ].filter((fact) => fact.value)

  return (
    <>
      <section className="relative overflow-hidden">
        <DoodleField
          className="text-sand-300"
          items={[
            { kind: 'leaf', left: '84%', top: '18%', rotate: 25, size: 34 },
            { kind: 'star', left: '92%', top: '62%', rotate: -10, size: 22 },
            { kind: 'pinecone', left: '4%', top: '70%', rotate: -18, size: 28 },
          ]}
        />
        <div className="relative mx-auto max-w-4xl px-4 pt-14 pb-10 sm:px-6 lg:pt-20">
          <p className="relative inline-block font-display text-xl text-ochre-600 italic sm:text-2xl">
            Přihláška
            <Squiggle className="absolute -bottom-2 left-0 h-2.5 w-full text-ochre-500" />
          </p>
          <h1 className="mt-3 text-4xl leading-tight font-medium text-olive-900 sm:text-6xl">
            Tábor {season.year}
            {season.theme && <span className="block text-olive-600">{season.theme}</span>}
          </h1>
          {form?.intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{form.intro}</p>}

          {facts.length > 0 && (
            <dl className="mt-10 grid gap-px overflow-hidden rounded-3xl bg-sand-300/60 sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-sand-100 p-5">
                  <dt className="text-sm text-ink-soft">{fact.label}</dt>
                  <dd className="mt-1 font-display text-xl text-olive-900">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        <RegistrationForm
          childQuestion={season.childQuestion ?? null}
          siblingDiscount={pricing?.siblingDiscount ?? null}
          gdprText={form?.gdprText ?? null}
          successTitle={form?.successTitle ?? null}
          successText={form?.successText ?? null}
          bankAccount={settings?.bankAccount ?? null}
        />
      </section>
    </>
  )
}
