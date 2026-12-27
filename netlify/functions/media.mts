import type { Config, Context } from '@netlify/functions'
import { readBody, refuseStranger } from '../lib/admin.mts'
import {
  isMediaId,
  MAX_PARTS,
  MEDIA_TYPES,
  mediaStore,
  PART_SIZE,
  type MediaFile,
} from '../lib/media.mts'
import { readRange } from '../lib/range.mts'
import { fail, ok } from '../lib/shared.mts'

/**
 * Films and pictures uploaded in the admin panel.
 *
 *   PUT     /api/media/:id?part=0   admin. One part of the file.
 *   POST    /api/media/:id          admin. All parts are sent: { type, size }.
 *   GET     /api/media/:id          public. The file, or the piece a player asks for.
 */

/** The address of a file always means the same bytes. */
const FOREVER = 'public, max-age=31536000, immutable'

const show = async (request: Request, id: string): Promise<Response> => {
  const store = mediaStore()
  const file = (await store.get(`${id}/about`, { type: 'json' })) as MediaFile | null
  if (!file) return fail(404, 'not_found', 'There is no such file.')

  const headers = new Headers({
    'content-type': file.type,
    'accept-ranges': 'bytes',
    'cache-control': FOREVER,
    'x-content-type-options': 'nosniff',
  })

  const range = readRange(request.headers.get('range'), file.size, PART_SIZE)

  if (range.kind === 'impossible') {
    headers.set('content-range', `bytes */${file.size}`)
    headers.set('cache-control', 'no-store')
    return new Response(null, { status: 416, headers })
  }

  if (range.kind === 'part') {
    const part = await store.get(`${id}/${range.part}`, { type: 'arrayBuffer' })
    if (!part) return fail(404, 'not_found', 'There is no such file.')

    const offset = range.part * PART_SIZE
    const piece = part.slice(range.start - offset, range.end - offset + 1)

    headers.set('content-range', `bytes ${range.start}-${range.end}/${file.size}`)
    headers.set('content-length', String(piece.byteLength))
    // The CDN does not know that this is only a piece, so it must not keep it.
    headers.set('netlify-cdn-cache-control', 'no-store')
    return new Response(request.method === 'HEAD' ? null : piece, { status: 206, headers })
  }

  headers.set('content-length', String(file.size))
  if (request.method === 'HEAD') return new Response(null, { headers })

  const parts = Math.ceil(file.size / PART_SIZE)
  let next = 0

  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const part = await store.get(`${id}/${next}`, { type: 'arrayBuffer' })
      if (part) controller.enqueue(new Uint8Array(part))
      next += 1
      if (!part || next === parts) controller.close()
    },
  })

  return new Response(body, { headers })
}

export default async (request: Request, context: Context): Promise<Response> => {
  const id = context.params['id'] ?? ''
  if (!isMediaId(id)) return fail(400, 'validation', 'id')

  if (request.method === 'GET' || request.method === 'HEAD') return show(request, id)

  const refusal = refuseStranger(request)
  if (refusal) return refusal

  const store = mediaStore()
  if (await store.getMetadata(`${id}/about`)) {
    return fail(409, 'validation', 'A finished file cannot be changed.')
  }

  if (request.method === 'PUT') {
    const part = Number(new URL(request.url).searchParams.get('part') ?? NaN)
    if (!Number.isInteger(part) || part < 0 || part >= MAX_PARTS) {
      return fail(400, 'validation', 'part')
    }

    const bytes = await request.arrayBuffer()
    if (bytes.byteLength === 0) return fail(400, 'validation', 'part')
    if (bytes.byteLength > PART_SIZE) return fail(413, 'validation', 'part')

    await store.set(`${id}/${part}`, bytes, { metadata: { size: bytes.byteLength } })
    return ok({ part })
  }

  if (request.method === 'POST') {
    const payload = await readBody(request)
    const type = MEDIA_TYPES.find((entry) => entry === payload?.['type'])
    const size = Number(payload?.['size'])
    if (!type) return fail(400, 'validation', 'type')
    if (!Number.isInteger(size) || size < 1 || size > MAX_PARTS * PART_SIZE) {
      return fail(400, 'validation', 'size')
    }

    const stored = await Promise.all(
      Array.from({ length: Math.ceil(size / PART_SIZE) }, (_, part) =>
        store.getMetadata(`${id}/${part}`),
      ),
    )
    const arrived = stored.every(
      (part, at) => part?.metadata['size'] === Math.min(PART_SIZE, size - at * PART_SIZE),
    )
    if (!arrived) return fail(400, 'validation', 'size')

    await store.setJSON(`${id}/about`, { type, size } satisfies MediaFile)
    return ok({ url: `/api/media/${id}` })
  }

  return fail(405, 'unknown', 'Method not allowed.')
}

export const config: Config = {
  path: '/api/media/:id',
}
