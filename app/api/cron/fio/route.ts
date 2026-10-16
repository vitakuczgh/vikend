import { FioRateLimitError, syncFioPayments } from '@/lib/payments/fio'

// Každodenní kontrola plateb (Vercel Cron, viz vercel.json).
// Vercel posílá hlavičku Authorization: Bearer <CRON_SECRET>.

export const maxDuration = 300

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!process.env.FIO_API_TOKEN) return Response.json({ skipped: 'FIO_API_TOKEN není nastavený' })

  try {
    const result = await syncFioPayments()
    console.info('Kontrola plateb (cron):', result)
    return Response.json(result)
  } catch (error) {
    const status = error instanceof FioRateLimitError ? 429 : 500
    console.error('Kontrola plateb selhala', error)
    return Response.json({ error: (error as Error).message }, { status })
  }
}
