import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'
import { readBody, refuseStranger } from '../lib/admin.mts'
import { fail, notifyTelegram, ok, type StoredRequest } from '../lib/shared.mts'

/**
 * Project requests API.
 *
 *   POST   /api/requests      — public. Stores an order and pings Telegram.
 *   GET    /api/requests      — admin. Lists every order, newest first.
 *   PATCH  /api/requests      — admin. Updates one order's status.
 *
 * Storage is Netlify Blobs, so there is no database to host or pay for. Reads
 * and writes are strongly consistent, which matters here: the admin panel must
 * see an order the moment it lands.
 *
 * Every order is kept under a key of its own, `req_…`, and the list is made of
 * those keys. There used to be a shared list under `index`: two orders arriving
 * at the same moment pushed each other out of it. It is no longer read.
 */

const store = () => getStore({ name: 'project-requests', consistency: 'strong' })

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

const readAll = async (): Promise<StoredRequest[]> => {
  const { blobs } = await store().list({ prefix: 'req_' })
  const orders = await Promise.all(
    blobs.map(({ key }) => store().get(key, { type: 'json' }) as Promise<StoredRequest | null>),
  )

  return orders
    .filter((order) => order !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export default async (request: Request, context: Context): Promise<Response> => {
  // ---------------------------------------------------------------- create --
  if (request.method === 'POST') {
    const payload = (await readBody(request)) ?? {}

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

    await store().setJSON(entry.id, entry)

    // Stored first, notified second: a Telegram outage must not lose an order,
    // and the visitor does not wait for it.
    context.waitUntil(notifyTelegram(entry))

    return ok(entry)
  }

  // ----------------------------------------------------------------- admin --
  const refusal = refuseStranger(request)
  if (refusal) return refusal

  if (request.method === 'GET') {
    const response = ok(await readAll())
    response.headers.set('cache-control', 'no-store')
    return response
  }

  if (request.method === 'PATCH') {
    const payload = (await readBody(request)) ?? {}
    const id = typeof payload['id'] === 'string' ? payload['id'] : ''
    const status = choice(payload['status'], [
      'new',
      'pending',
      'in-progress',
      'completed',
      'cancelled',
    ])

    if (!/^req_[a-z0-9-]+$/.test(id) || !status) {
      return fail(400, 'validation', 'An id and status are required.')
    }

    const existing = (await store().get(id, { type: 'json' })) as StoredRequest | null
    if (!existing) return fail(404, 'not_found', 'That request no longer exists.')

    const updated: StoredRequest = { ...existing, status, updatedAt: new Date().toISOString() }
    await store().setJSON(updated.id, updated)

    return ok(updated)
  }

  return fail(405, 'unknown', 'Method not allowed.')
}

export const config: Config = {
  path: '/api/requests',
}
