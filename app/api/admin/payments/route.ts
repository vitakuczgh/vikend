import { FioRateLimitError, syncFioPayments } from '@/lib/payments/fio'
import { verifyStudioUser } from '@/lib/studioAuth'

// Ruční kontrola plateb tlačítkem v nástroji „Přihlášky“ ve Studiu.

export const maxDuration = 300

export async function POST(request: Request) {
  const user = await verifyStudioUser(request)
  if (!user) return Response.json({ error: 'Nepřihlášený uživatel' }, { status: 401 })
  if (!process.env.FIO_API_TOKEN) {
    return Response.json({ error: 'Napojení na Fio banku zatím není nastavené (chybí FIO_API_TOKEN).' }, { status: 503 })
  }

  try {
    return Response.json(await syncFioPayments())
  } catch (error) {
    const status = error instanceof FioRateLimitError ? 429 : 500
    console.error('Kontrola plateb selhala', error)
    return Response.json({ error: (error as Error).message }, { status })
  }
}
