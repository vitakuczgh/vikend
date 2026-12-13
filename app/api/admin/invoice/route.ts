import { invoicePdfFor } from '@/lib/invoice/invoice'
import { verifyStudioUser } from '@/lib/studioAuth'

// Stažení faktury k přihlášce z nástroje „Přihlášky“ ve Studiu.
// Tělo: { id: string } – ID přihlášky. Smí jen přihlášený člen projektu.

export async function POST(request: Request) {
  const user = await verifyStudioUser(request)
  if (!user) return Response.json({ error: 'Nepřihlášený uživatel' }, { status: 401 })

  const body = (await request.json().catch(() => null)) as { id?: unknown } | null
  const id = typeof body?.id === 'string' ? body.id.replace(/^drafts\./, '') : ''
  if (!id) return Response.json({ error: 'Chybí přihláška' }, { status: 400 })

  const invoice = await invoicePdfFor(id)
  if (!invoice) {
    return Response.json(
      { error: 'K této přihlášce nejde vystavit fakturu (náhradník, zrušená, nebo chybí částka či variabilní symbol).' },
      { status: 422 },
    )
  }

  return new Response(Buffer.from(invoice.pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${invoice.fileName}"`,
      'Cache-Control': 'no-store',
    },
  })
}
