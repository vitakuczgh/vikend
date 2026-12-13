// HTML e-mailu: jednoduché tabulky a inline styly, ať vypadá dobře v Gmailu, Seznamu i Outlooku.

const colors = {
  page: '#f7f4ec',
  card: '#ffffff',
  ink: '#232a1e',
  soft: '#565e4c',
  olive: '#55613f',
  sand: '#eee8d9',
  ochre: '#a86a2d',
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export type PaymentBox = {
  amount: number
  account: string
  iban: string | null
  variableSymbol: string | null
  /** cid obrázku s QR kódem (inline příloha) */
  qrCid: string | null
  /** Krátká poznámka pod platebními údaji (např. že je v příloze faktura) */
  note?: string | null
}

export function renderEmail({
  title,
  body,
  payment,
  logoUrl,
  footer,
}: {
  title: string
  body: string
  payment?: PaymentBox | null
  logoUrl?: string | null
  footer: string[]
}) {
  const paragraphs = body
    .trim()
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${colors.ink}">${escape(paragraph).replace(/\n/g, '<br>')}</p>`,
    )
    .join('')

  const rows = payment
    ? [
        ['Částka', `${payment.amount.toLocaleString('cs-CZ')} Kč`],
        ['Číslo účtu', payment.account],
        payment.iban ? ['IBAN', payment.iban.replace(/(.{4})/g, '$1 ').trim()] : null,
        payment.variableSymbol ? ['Variabilní symbol', payment.variableSymbol] : null,
      ].filter(Boolean) as [string, string][]
    : []

  const paymentHtml = payment
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;background:${colors.sand};border-radius:16px">
        <tr>
          <td style="padding:20px 24px;vertical-align:top">
            ${rows
              .map(
                ([label, value]) => `
              <p style="margin:0 0 2px;font-size:13px;color:${colors.soft}">${label}</p>
              <p style="margin:0 0 12px;font-family:Georgia,serif;font-size:20px;color:${colors.ink}">${escape(value)}</p>`,
              )
              .join('')}
            ${payment.note ? `<p style="margin:4px 0 0;font-size:14px;color:${colors.soft}">${escape(payment.note)}</p>` : ''}
          </td>
          ${
            payment.qrCid
              ? `<td width="170" style="padding:16px 20px 16px 0;vertical-align:middle;text-align:center">
                  <img src="cid:${payment.qrCid}" width="150" height="150" alt="QR Platba" style="display:block;border-radius:8px;margin:0 auto">
                  <p style="margin:6px 0 0;font-size:12px;color:${colors.soft}">QR Platba</p>
                </td>`
              : ''
          }
        </tr>
      </table>`
    : ''

  const html = `<!doctype html>
<html lang="cs">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(title)}</title></head>
  <body style="margin:0;padding:0;background:${colors.page}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${colors.page}">
      <tr>
        <td align="center" style="padding:32px 16px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${colors.card};border-radius:24px;font-family:Arial,Helvetica,sans-serif">
            <tr>
              <td style="padding:32px 32px 8px">
                ${logoUrl ? `<img src="${logoUrl}" width="64" height="64" alt="" style="display:block;border-radius:50%;margin-bottom:16px">` : ''}
                <h1 style="margin:0 0 20px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:${colors.olive}">${escape(title)}</h1>
                ${paragraphs}
                ${paymentHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;border-top:1px solid ${colors.sand}">
                ${footer.map((line) => `<p style="margin:0 0 4px;font-size:13px;color:${colors.soft}">${escape(line)}</p>`).join('')}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  const text = [
    body.trim(),
    rows.length ? `\n${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}${payment?.note ? `\n${payment.note}` : ''}` : '',
    `\n—\n${footer.join('\n')}`,
  ].join('\n')

  return { html, text }
}
