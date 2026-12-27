import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'
import { cleanDraft, wrongFields } from '../../src/shared/lib/contact-rules.ts'
import type { ContactMessage } from '../../src/shared/types/request.ts'
import { readBody, refuseStranger } from '../lib/admin.mts'
import { fail, notifyMessage, ok } from '../lib/shared.mts'

/**
 * Messages from the contact form.
 *
 *   POST    /api/messages       public. Stores a message and pings Telegram.
 *   GET     /api/messages       admin. All of them, newest first.
 *   DELETE  /api/messages?id=   admin. Removes one.
 *
 * Every message is kept under a key of its own, so two that arrive at the same
 * moment cannot push each other out.
 */

const store = () => getStore({ name: 'messages', consistency: 'strong' })

const readAll = async (): Promise<ContactMessage[]> => {
  const { blobs } = await store().list()
  const messages = await Promise.all(
    blobs.map(({ key }) => store().get(key, { type: 'json' }) as Promise<ContactMessage | null>),
  )

  return messages
    .filter((message) => message !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export default async (request: Request, context: Context): Promise<Response> => {
  if (request.method === 'POST') {
    const draft = cleanDraft((await readBody(request)) ?? {})
    const [wrong] = wrongFields(draft)
    if (wrong) return fail(400, 'validation', wrong)

    const message: ContactMessage = {
      id: `msg_${crypto.randomUUID()}`,
      ...draft,
      createdAt: new Date().toISOString(),
    }
    await store().setJSON(message.id, message)

    // The message is safe by now, so the visitor does not wait for Telegram.
    context.waitUntil(notifyMessage(message))

    return ok(message)
  }

  const refusal = refuseStranger(request)
  if (refusal) return refusal

  if (request.method === 'GET') {
    const response = ok(await readAll())
    response.headers.set('cache-control', 'no-store')
    return response
  }

  if (request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id') ?? ''
    if (!/^msg_[a-z0-9-]+$/.test(id)) return fail(400, 'validation', 'id')

    await store().delete(id)
    return ok(id)
  }

  return fail(405, 'unknown', 'Method not allowed.')
}

export const config: Config = {
  path: '/api/messages',
  // Anybody can write here, so nobody gets to flood it: 20 calls a minute each.
  rateLimit: {
    windowLimit: 20,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
}
