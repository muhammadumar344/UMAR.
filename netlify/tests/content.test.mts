import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import { getStore, setEnvironmentContext } from '@netlify/blobs'
import { BlobsServer } from '@netlify/blobs/server'
import type { Context } from '@netlify/functions'
import contentApi from '../functions/content.mts'
import mediaApi from '../functions/media.mts'

/** The functions as they are deployed, against the storage server Netlify uses locally. */

const PASSWORD = 'sinov-paroli'
let server: BlobsServer
let folder = ''

type Handler = (request: Request, context: Context) => Promise<Response>
interface Answer<T> {
  ok: boolean
  data: T
  error: { code: string; message: string }
}
interface Content {
  videos: { id: string; title: string; poster: string }[]
  certificates: { id: string; title: string }[]
  hidden: string[]
}

interface Options {
  method?: string
  body?: unknown
  admin?: boolean | string
  headers?: Record<string, string>
  params?: Record<string, string>
}

const call = async (handler: Handler, path: string, options: Options = {}): Promise<Response> => {
  const { method = 'GET', body, admin = false, headers = {}, params = {} } = options
  const raw = body instanceof Uint8Array
  const request = new Request(`https://umar.test${path}`, {
    method,
    headers: {
      ...(body !== undefined && !raw && { 'content-type': 'application/json' }),
      ...(admin && { 'x-admin-password': typeof admin === 'string' ? admin : PASSWORD }),
      ...headers,
    },
    ...(body !== undefined && { body: raw ? Buffer.from(body) : JSON.stringify(body) }),
  })
  return handler(request, { params } as unknown as Context)
}

const read = async <T,>(response: Response): Promise<Answer<T>> =>
  (await response.json()) as Answer<T>

const saveContent = (kind: string, body: unknown, admin: boolean | string = true) =>
  call(contentApi, `/api/content/${kind}`, { method: 'POST', body, admin, params: { kind } })

const removeContent = (kind: string, id: string) =>
  call(contentApi, `/api/content/${kind}?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    admin: true,
    params: { kind },
  })

const content = async (): Promise<Content> =>
  (await read<Content>(await call(contentApi, '/api/content'))).data

const PART = 3 * 1024 * 1024
const bytes = (size: number, seed = 7): Uint8Array =>
  Uint8Array.from({ length: size }, (_, i) => (i * 31 + seed + (i >> 9)) & 255)

const upload = async (id: string, file: Uint8Array, type = 'video/mp4'): Promise<Response> => {
  for (let part = 0; part * PART < file.length; part += 1) {
    const sent = await call(mediaApi, `/api/media/${id}?part=${part}`, {
      method: 'PUT',
      body: file.slice(part * PART, (part + 1) * PART),
      admin: true,
      params: { id },
    })
    assert.equal(sent.status, 200, await sent.clone().text())
  }
  return call(mediaApi, `/api/media/${id}`, {
    method: 'POST',
    body: { type, size: file.length },
    admin: true,
    params: { id },
  })
}

const media = (id: string, range?: string, method = 'GET') =>
  call(mediaApi, `/api/media/${id}`, {
    method,
    params: { id },
    ...(range && { headers: { range } }),
  })

const mediaId = (name: string, age = 0): string =>
  `med_${(Date.now() - age).toString(36)}_${name.padEnd(12, '0')}`

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'umar-content-'))
  server = new BlobsServer({ directory: folder, token: 'token' })
  const { port } = await server.start()
  const edgeURL = `http://localhost:${port}`
  setEnvironmentContext({ edgeURL, uncachedEdgeURL: edgeURL, siteID: 'site', token: 'token' })
})

after(async () => {
  await server.stop()
  await rm(folder, { recursive: true, force: true })
})

beforeEach(async () => {
  process.env['ADMIN_PASSWORD'] = PASSWORD
  for (const name of ['content', 'media']) {
    const store = getStore(name)
    const { blobs } = await store.list()
    for (const { key } of blobs) await store.delete(key)
  }
})

const video = { title: 'Nasiya daftari, 5-qism', link: 'https://youtu.be/dQw4w9WgXcQ' }

void test('an empty site answers with empty lists', async () => {
  const response = await call(contentApi, '/api/content')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual((await read<Content>(response)).data, {
    videos: [],
    certificates: [],
    hidden: [],
  })
})

void test('only the admin can change the site, and nobody can when there is no password', async () => {
  const anyone = await saveContent('videos', video, false)
  assert.equal(anyone.status, 401)
  assert.equal((await read(anyone)).error.code, 'unauthorized')
  assert.equal((await saveContent('videos', video, 'boshqa-parol')).status, 401)

  delete process.env['ADMIN_PASSWORD']
  assert.equal((await saveContent('videos', video)).status, 401)
  assert.equal((await saveContent('videos', video, false)).status, 401)
  assert.deepEqual((await content()).videos, [])
})

void test('a saved video is there for everybody, newest first, and saving again changes it', async () => {
  const first = (await read<Content>(await saveContent('videos', video))).data.videos[0]
  assert.ok(first)
  await saveContent('videos', { ...video, title: 'Ikkinchi' })
  assert.deepEqual(
    (await content()).videos.map((entry) => entry.title),
    ['Ikkinchi', 'Nasiya daftari, 5-qism'],
  )

  await saveContent('videos', { ...first, title: 'Beshinchi qism' })
  assert.deepEqual(
    (await content()).videos.map((entry) => [entry.id === first.id, entry.title]),
    [
      [false, 'Ikkinchi'],
      [true, 'Beshinchi qism'],
    ],
  )
})

void test('two entries saved at the same moment are both kept', async () => {
  await Promise.all(
    ['Bir', 'Ikki', 'Uch', 'Toʻrt'].map((title) => saveContent('videos', { ...video, title })),
  )
  assert.equal((await content()).videos.length, 4)
})

void test('what cannot be saved names the field', async () => {
  const response = await saveContent('certificates', {
    title: 'Claude 101',
    issuer: 'Claude Academy',
  })
  assert.equal(response.status, 400)
  const { error } = await read(response)
  assert.equal(error.code, 'validation')
  assert.equal(error.message, 'date')
  assert.equal((await saveContent('passwords', video)).status, 400)
})

void test('a built-in entry can be hidden and shown again', async () => {
  await saveContent('hidden', { id: 'videos/nasiya-1' })
  await saveContent('hidden', { id: 'videos/nasiya-1' })
  assert.deepEqual((await content()).hidden, ['videos/nasiya-1'])
  assert.equal((await saveContent('hidden', { id: '<b>' })).status, 400)
  await removeContent('hidden', 'videos/nasiya-1')
  assert.deepEqual((await content()).hidden, [])
})

void test('an uploaded film plays piece by piece', async () => {
  const id = mediaId('film')
  const film = bytes(PART * 2 + 12_345)
  assert.equal((await upload(id, film)).status, 200)

  const start = await media(id, 'bytes=0-')
  assert.equal(start.status, 206)
  assert.equal(start.headers.get('content-type'), 'video/mp4')
  assert.equal(start.headers.get('content-range'), `bytes 0-${PART - 1}/${film.length}`)
  assert.equal(start.headers.get('accept-ranges'), 'bytes')
  assert.equal(start.headers.get('netlify-cdn-cache-control'), 'no-store')
  assert.deepEqual(new Uint8Array(await start.arrayBuffer()), film.slice(0, PART))

  const middle = await media(id, `bytes=${PART + 10}-${PART + 19}`)
  assert.equal(middle.headers.get('content-length'), '10')
  assert.deepEqual(new Uint8Array(await middle.arrayBuffer()), film.slice(PART + 10, PART + 20))

  const end = await media(id, 'bytes=-5')
  assert.equal(
    end.headers.get('content-range'),
    `bytes ${film.length - 5}-${film.length - 1}/${film.length}`,
  )
  assert.deepEqual(new Uint8Array(await end.arrayBuffer()), film.slice(-5))

  assert.equal((await media(id, 'bytes=99999999-')).status, 416)

  const whole = await media(id)
  assert.equal(whole.status, 200)
  assert.deepEqual(new Uint8Array(await whole.arrayBuffer()), film)

  const head = await media(id, undefined, 'HEAD')
  assert.equal(head.headers.get('content-length'), String(film.length))
  assert.equal((await head.arrayBuffer()).byteLength, 0)
})

void test('a file that did not arrive whole, or is not a picture or a film, is refused', async () => {
  const id = mediaId('broken')
  const sent = await call(mediaApi, `/api/media/${id}?part=0`, {
    method: 'PUT',
    body: bytes(100),
    admin: true,
    params: { id },
  })
  assert.equal(sent.status, 200)
  const finish = (body: unknown) =>
    call(mediaApi, `/api/media/${id}`, { method: 'POST', body, admin: true, params: { id } })
  assert.equal((await finish({ type: 'video/mp4', size: 101 })).status, 400)
  assert.equal((await finish({ type: 'image/svg+xml', size: 100 })).status, 400)
  assert.equal((await finish({ type: 'text/html', size: 100 })).status, 400)
  assert.equal((await media(id)).status, 404)
  assert.equal((await finish({ type: 'image/webp', size: 100 })).status, 200)
  // A finished file never changes: its address is cached for good.
  assert.equal((await finish({ type: 'image/webp', size: 100 })).status, 409)
})

void test('uploading needs the password, a sane name and a small enough piece', async () => {
  const id = mediaId('limits')
  const put = (options: Options, name = id, part = '0') =>
    call(mediaApi, `/api/media/${name}?part=${part}`, {
      method: 'PUT',
      body: bytes(10),
      admin: true,
      params: { id: name },
      ...options,
    })
  assert.equal((await put({ admin: false })).status, 401)
  assert.equal((await put({}, '../requests')).status, 400)
  assert.equal((await put({}, id, '-1')).status, 400)
  assert.equal((await put({}, id, '999')).status, 400)
  assert.equal((await put({ body: bytes(PART + 1) })).status, 413)
})

void test('files leave together with what used them, forgotten uploads after a day', async () => {
  const poster = mediaId('poster')
  const other = mediaId('other')
  const forgotten = mediaId('forgotten', 2 * 24 * 60 * 60 * 1000)
  for (const id of [poster, other, forgotten]) await upload(id, bytes(50), 'image/webp')

  const saved = await saveContent('videos', { ...video, poster: `/api/media/${poster}` })
  const entry = (await read<Content>(saved)).data.videos[0]
  assert.ok(entry)
  assert.equal((await media(forgotten)).status, 404)
  assert.equal((await media(poster)).status, 200)

  await saveContent('videos', { ...entry, poster: `/api/media/${other}` })
  assert.equal((await media(poster)).status, 404)
  assert.equal((await media(other)).status, 200)

  await removeContent('videos', entry.id)
  assert.equal((await media(other)).status, 404)
})
