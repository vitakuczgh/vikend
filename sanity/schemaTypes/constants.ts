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

// Volby z přihlášky na tábor (sdílí je Studio i formulář na webu)

export const insurers = [
  { title: '111 VZP', value: '111' },
  { title: '201 VOZP', value: '201' },
  { title: '205 ČPZP', value: '205' },
  { title: '207 OZP', value: '207' },
  { title: '209 ZP Škoda', value: '209' },
  { title: '211 ZP MV ČR', value: '211' },
  { title: '213 RBP', value: '213' },
]

export const grades = ['1.', '2.', '3.', '4.', '5.', '6. / prima', '7. / sekunda', '8. / tercie', '9. / kvarta', 'střední škola']

export const relations = ['Matka', 'Otec', 'Babička', 'Dědeček', 'Opatrovník', 'Jiný zákonný zástupce']

export const contactTopics = [
  { title: 'Letní tábor', value: 'camp' },
  { title: 'Erasmus+', value: 'erasmus' },
  { title: 'Akce pro dospělé', value: 'adults' },
  { title: 'Něco jiného', value: 'other' },
]
