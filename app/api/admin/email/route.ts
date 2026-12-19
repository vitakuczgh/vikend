import { emailConfigured, sendRegistrationEmail, type RegistrationEmailKind } from '@/lib/email/registrationEmails'
import { verifyStudioUser } from '@/lib/studioAuth'

// Ruční odeslání jednoho e-mailu k přihlášce (např. ukázka nebo potvrzení, které nedorazilo).
// Tělo: { id: string, kind: 'confirmation' | 'reminder' | 'received' }. Smí jen přihlášený člen projektu.
// Náhradníkovi odejde místo potvrzení text pro náhradníky.

const kinds: RegistrationEmailKind[] = ['confirmation', 'reminder', 'received']

export async function POST(request: Request) {
  const user = await verifyStudioUser(request)
  if (!user) return Response.json({ error: 'Nepřihlášený uživatel' }, { status: 401 })
  if (!emailConfigured()) {
    return Response.json({ error: 'Odesílání e-mailů zatím není nastavené (chybí RESEND_API_KEY / EMAIL_FROM).' }, { status: 503 })
  }

  const body = (await request.json().catch(() => null)) as { id?: unknown; kind?: unknown } | null
  const kind = kinds.find((item) => item === body?.kind)
  if (typeof body?.id !== 'string' || !kind) return Response.json({ error: 'Chybí přihláška nebo druh e-mailu' }, { status: 400 })

  const result = await sendRegistrationEmail(kind, body.id)
  return Response.json(result, { status: result.ok ? 200 : 502 })
}
