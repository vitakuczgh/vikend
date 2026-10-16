/** '2026-07-05' → '5. 7. 2026' */
export function formatDate(value: string | null | undefined) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  return `${day}. ${month}. ${year}`
}

/** Rozsah termínů: '5.–18. 7. 2026', '28. 6.–4. 7. 2026', '28. 12. 2026 až 2. 1. 2027' */
export function formatDateRange(start: string | null | undefined, end: string | null | undefined) {
  if (!start) return formatDate(end)
  if (!end) return formatDate(start)
  const [y1, m1, d1] = start.split('-').map(Number)
  const [y2, m2, d2] = end.split('-').map(Number)
  if (y1 !== y2) return `${formatDate(start)} až ${formatDate(end)}`
  if (m1 !== m2) return `${d1}. ${m1}.–${d2}. ${m2}. ${y2}`
  return `${d1}.–${d2}. ${m2}. ${y2}`
}

export const formatPrice = (value: number) => `${value.toLocaleString('cs-CZ')} Kč`
