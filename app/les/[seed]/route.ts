import { FOREST_SEEDS, forestSvg } from '@/lib/treeline'

// Statické SVG s lesem pro přechody sekcí (viz components/Treeline.tsx)

export function generateStaticParams() {
  return FOREST_SEEDS.map((seed) => ({ seed: String(seed) }))
}

export async function GET(_request: Request, { params }: RouteContext<'/les/[seed]'>) {
  const seed = Number((await params).seed)
  if (!Number.isInteger(seed) || seed < 0 || seed > 1000) return new Response('Not found', { status: 404 })
  return new Response(forestSvg(seed), {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
