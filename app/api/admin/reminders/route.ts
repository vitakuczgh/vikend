import { emailConfigured, sendRegistrationEmail } from '@/lib/email/registrationEmails'
import { verifyStudioUser } from '@/lib/studioAuth'
import { writeClient } from '@/sanity/lib/writeClient'

// Odeslání připomínek platby z nástroje „Přihlášky“ ve Studiu.
// Tělo: { ids: string[] } – ID přihlášek. Smí jen přihlášený člen projektu.

// Hromadná připomínka může běžet déle (cca 0,6 s na e-mail)
export const maxDuration = 300

export async function POST(request: Request) {
  const user = await verifyStudioUser(request)
  if (!user) return Response.json({ error: 'Nepřihlášený uživatel' }, { status: 401 })
  if (!emailConfigured()) {
    return Response.json({ error: 'Odesílání e-mailů zatím není nastavené (chybí RESEND_API_KEY / EMAIL_FROM).' }, { status: 503 })
  }

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null
  const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === 'string').slice(0, 200) : []
  if (!ids.length) return Response.json({ error: 'Chybí přihlášky' }, { status: 400 })

  // Připomínat jen nezaplacené přihlášky s e-mailem (ne zrušené a náhradníky)
  const eligible = await writeClient.fetch<string[]>(
    `*[_id in $ids && _type in ["campRegistration", "adultRegistration"] && defined(email)
      && !(status in ["cancelled", "waitlist"]) && !(payment.status in ["paid", "refunded"])]._id`,
    { ids },
  )

  const failed: { id: string; error: string }[] = []
  for (const [index, id] of eligible.entries()) {
    // Resend zvládá 2 požadavky za sekundu
    if (index) await new Promise((resolve) => setTimeout(resolve, 600))
    const result = await sendRegistrationEmail('reminder', id)
    if (!result.ok) failed.push({ id, error: result.error })
  }

  console.info(`Připomínky odeslal ${user.email ?? user.id}: ${eligible.length - failed.length}/${eligible.length}`)
  return Response.json({ sent: eligible.length - failed.length, skipped: ids.length - eligible.length, failed })
}
