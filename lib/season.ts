import { formatDateRange, formatPrice } from './format'

type SeasonLike = {
  startDate?: string | null
  endDate?: string | null
  place?: string | null
  ageRange?: { from?: number | null; to?: number | null } | null
  pricing?: { price?: number | null } | null
}

/** Rychlé informace o ročníku (termín, místo, věk, cena) pro kartičky. */
export function seasonFacts(season: SeasonLike) {
  const price = season.pricing?.price ? formatPrice(season.pricing.price) : null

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
