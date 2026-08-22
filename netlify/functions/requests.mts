import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'
import { fail, isAuthorised, notifyTelegram, ok, type StoredRequest } from './_shared.mts'

/**
 * Project requests API.
 *
 *   POST   /api/requests      — public. Stores an order and pings Telegram.
 *   GET    /api/requests      — admin. Lists every order.
 *   PATCH  /api/requests      — admin. Updates one order's status.
 *
 * Storage is Netlify Blobs, so there is no database to host or pay for. Reads
 * and writes are strongly consistent, which matters here: the admin panel must
 * see an order the moment it lands.
 */

const STORE = 'project-requests'
const INDEX = 'index'

const MAX_LENGTHS: Record<string, number> = {
  name: 120,
  email: 200,
  messenger: 120,
  company: 160,
  description: 4000,
  referenceUrl: 400,
  additionalRequirements: 2000,
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const text = (value: unknown, field: string): string =>
  typeof value === 'string' ? value.trim().slice(0, MAX_LENGTHS[field] ?? 500) : ''

const choice = (value: unknown, allowed: string[]): string | null =>
  typeof value === 'string' && allowed.includes(value) ? value : null

const readIndex = async (store: ReturnType<typeof getStore>): Promise<string[]> => {
  const raw = await store.get(INDEX, { type: 'json' })
  return Array.isArray(raw) ? (raw as string[]) : []
}

export default async (request: Request, _context: Context): Promise<Response> => {
  const store = getStore(STORE)

  // ---------------------------------------------------------------- create --
  if (request.method === 'POST') {
    let payload: Record<string, unknown>

    try {
      payload = (await request.json()) as Record<string, unknown>
    } catch {
      return fail(400, 'validation', 'Invalid request body.')
    }

    const name = text(payload['name'], 'name')
    const email = text(payload['email'], 'email')
    const description = text(payload['description'], 'description')

    // Re-validated on the server: client-side checks are a convenience, never a
    // guarantee, because anything can POST here.
    if (name.length < 2) return fail(400, 'validation', 'A name is required.')
    if (!EMAIL.test(email)) return fail(400, 'validation', 'A valid email is required.')
    if (description.length < 10) return fail(400, 'validation', 'A description is required.')

    const now = new Date().toISOString()
    const entry: StoredRequest = {
      id: `req_${crypto.randomUUID()}`,
      name,
      email,
      messenger: text(payload['messenger'], 'messenger'),
      company: text(payload['company'], 'company'),
      projectType: choice(payload['projectType'], [
        'website',
        'landing-page',
        'web-app',
        'backend',
        'ai-integration',
        '3d-website',
        'other',
      ]),
      budget: choice(payload['budget'], [
        'under-100',
        '100-250',
        '250-500',
        '500-1000',
        '1000-plus',
      ]),
      deadline: choice(payload['deadline'], [
        'asap',
        '1-week',
        '2-4-weeks',
        '1-2-months',
        'flexible',
      ]),
      description,
      referenceUrl: text(payload['referenceUrl'], 'referenceUrl'),
      additionalRequirements: text(payload['additionalRequirements'], 'additionalRequirements'),
      status: 'new',
      createdAt: now,
      updatedAt: now,
    }

    await store.setJSON(entry.id, entry)
    await store.setJSON(INDEX, [entry.id, ...(await readIndex(store))])

    // Stored first, notified second — a Telegram outage must not lose an order.
    await notifyTelegram(entry)

    return ok(entry)
  }

  // ----------------------------------------------------------------- admin --
  if (!isAuthorised(request)) {
    return fail(401, 'unauthorized', 'Incorrect password.')
  }

  if (request.method === 'GET') {
    const ids = await readIndex(store)

    const entries = await Promise.all(
      ids.map((id) => store.get(id, { type: 'json' }) as Promise<StoredRequest | null>),
    )

    return ok(entries.filter((entry): entry is StoredRequest => entry !== null))
  }

  if (request.method === 'PATCH') {
    let payload: { id?: string; status?: string }

    try {
      payload = (await request.json()) as { id?: string; status?: string }
    } catch {
      return fail(400, 'validation', 'Invalid request body.')
    }

    const status = choice(payload['status'], [
      'new',
      'pending',
      'in-progress',
      'completed',
      'cancelled',
    ])

    if (!payload.id || !status) return fail(400, 'validation', 'An id and status are required.')

    const existing = (await store.get(payload.id, { type: 'json' })) as StoredRequest | null
    if (!existing) return fail(404, 'not_found', 'That request no longer exists.')

    const updated: StoredRequest = { ...existing, status, updatedAt: new Date().toISOString() }
    await store.setJSON(updated.id, updated)

    return ok(updated)
  }

  return fail(405, 'unknown', 'Method not allowed.')
}

export const config: Config = {
  path: '/api/requests',
}
