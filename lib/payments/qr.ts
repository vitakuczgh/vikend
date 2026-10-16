import 'server-only'

import QRCode from 'qrcode'

/**
 * Převod českého čísla účtu („předčíslí-číslo/kód banky“) na IBAN.
 * Např. 2200202685/2010 → CZ…2010 0000 0022 0020 2685
 */
export function czechAccountToIban(account: string): string | null {
  const match = account.replace(/\s/g, '').match(/^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/)
  if (!match) return null
  const [, prefix = '', number, bank] = match
  const bban = bank + prefix.padStart(6, '0') + number.padStart(10, '0')
  // Kontrolní číslice: BBAN + „CZ00“ převedené na čísla (C=12, Z=35), modulo 97
  const numeric = `${bban}123500`
  let remainder = 0
  for (const digit of numeric) remainder = (remainder * 10 + Number(digit)) % 97
  const check = String(98 - remainder).padStart(2, '0')
  return `CZ${check}${bban}`
}

/** Text QR Platby (formát SPD, který čtou všechny české bankovní aplikace). */
export function spdPayload({
  account,
  amount,
  variableSymbol,
  message,
}: {
  account: string
  amount: number
  variableSymbol?: string | null
  message?: string | null
}) {
  const iban = czechAccountToIban(account)
  if (!iban) return null
  // Zpráva bez diakritiky a bez hvězdičky (oddělovač formátu), nejvýš 60 znaků
  const msg = (message ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[*]/g, '')
    .slice(0, 60)
    .trim()
  return [
    'SPD*1.0',
    `ACC:${iban}`,
    `AM:${amount.toFixed(2)}`,
    'CC:CZK',
    variableSymbol ? `X-VS:${variableSymbol}` : null,
    msg ? `MSG:${msg}` : null,
  ]
    .filter(Boolean)
    .join('*')
}

/** QR kód jako PNG (pro e-mail) – tmavě olivový na bílém pozadí. */
export function qrPng(payload: string) {
  return QRCode.toBuffer(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 360,
    color: { dark: '#2e3727', light: '#ffffff' },
  })
}

/** QR kód jako SVG (pro stránku po odeslání přihlášky). */
export function qrSvg(payload: string) {
  return QRCode.toString(payload, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: { dark: '#2e3727', light: '#ffffff' },
  })
}
