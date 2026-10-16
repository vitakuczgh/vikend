import { formatDate, formatDateRange, formatPrice } from './format'

type SeasonLike = {
  startDate?: string | null
  endDate?: string | null
  place?: string | null
  ageRange?: { from?: number | null; to?: number | null } | null
  pricing?: { price?: number | null; earlyPrice?: number | null; earlyPriceUntil?: string | null } | null
}

/** Rychlé informace o ročníku (termín, místo, věk, cena) pro kartičky. */
export function seasonFacts(season: SeasonLike) {
  const pricing = season.pricing
  const price =
    pricing?.earlyPrice && pricing.earlyPriceUntil
      ? `${formatPrice(pricing.earlyPrice)} do ${formatDate(pricing.earlyPriceUntil)}, poté ${formatPrice(pricing.price ?? 0)}`
      : pricing?.price
        ? formatPrice(pricing.price)
        : null

  return [
    { label: 'Termín', value: formatDateRange(season.startDate, season.endDate) },
    { label: 'Místo', value: season.place },
    {
      label: 'Věk',
      value: season.ageRange?.from && season.ageRange?.to ? `${season.ageRange.from}–${season.ageRange.to} let` : null,
    },
    { label: 'Cena', value: price },
  ].filter((fact): fact is { label: string; value: string } => !!fact.value)
}
