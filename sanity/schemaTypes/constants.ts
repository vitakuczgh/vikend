// Společné číselníky pro schémata a strukturu Studia

export const paymentStatuses = [
  { title: '⏳ Nezaplaceno', value: 'unpaid' },
  { title: '◐ Zaplacena záloha', value: 'partial' },
  { title: '✅ Zaplaceno', value: 'paid' },
  { title: '↩ Vráceno', value: 'refunded' },
]

export const registrationStatuses = [
  { title: 'Nová', value: 'new' },
  { title: 'Potvrzená', value: 'confirmed' },
  { title: 'Náhradník', value: 'waitlist' },
  { title: 'Zrušená', value: 'cancelled' },
]

export const eventStatuses = [
  { title: 'Připravujeme', value: 'planned' },
  { title: 'Přihlášky otevřené', value: 'open' },
  { title: 'Obsazeno', value: 'full' },
  { title: 'Proběhlo', value: 'finished' },
  { title: 'Zrušeno', value: 'cancelled' },
]

export function labelFor(list: { title: string; value: string }[], value: string | undefined) {
  return list.find((item) => item.value === value)?.title ?? ''
}
