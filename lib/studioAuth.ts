import 'server-only'

import { projectId } from '@/sanity/env'

const allowedRoles = new Set(['administrator', 'editor', 'developer'])

type SanityUser = { id: string; name?: string; email?: string; roles?: { name: string }[] }

/**
 * Ověří, že požadavek posílá přihlášený člen projektu ve Studiu.
 * Studio posílá svůj přihlašovací token v hlavičce Authorization, ten se ověří přímo u Sanity.
 */
export async function verifyStudioUser(request: Request): Promise<SanityUser | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null

  const response = await fetch(`https://${projectId}.api.sanity.io/v2021-06-07/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  if (!response.ok) return null
  const user = (await response.json()) as SanityUser
  if (!user?.id || !user.roles?.some((role) => allowedRoles.has(role.name))) return null
  return user
}
