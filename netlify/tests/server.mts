import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach } from 'node:test'
import { getStore, setEnvironmentContext } from '@netlify/blobs'
import { BlobsServer } from '@netlify/blobs/server'
import type { Context } from '@netlify/functions'

/** Calls the functions as they are deployed, against the storage server Netlify uses locally. */

const PASSWORD = 'sinov-paroli'

type Handler = (request: Request, context: Context) => Promise<Response>

export interface Answer<T> {
  ok: boolean
  data: T
  error: { code: string; message: string }
}

export interface Options {
  method?: string
  body?: unknown
  admin?: boolean | string
  headers?: Record<string, string>
  params?: Record<string, string>
}

/** What the functions still had to finish after giving their answer. */
export const unfinished: Promise<unknown>[] = []

export const call = async (
  handler: Handler,
  path: string,
  options: Options = {},
): Promise<Response> => {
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
  const waitUntil = (work: Promise<unknown>): void => void unfinished.push(work)
  return handler(request, { params, waitUntil } as unknown as Context)
}

export const read = async <T,>(response: Response): Promise<Answer<T>> =>
  (await response.json()) as Answer<T>

/** Storage for the tests of one file. These stores are empty before each of them. */
export const useStorage = (...names: string[]): void => {
  let server: BlobsServer
  let folder = ''

  before(async () => {
    folder = await mkdtemp(join(tmpdir(), 'umar-functions-'))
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
    unfinished.length = 0
    for (const name of names) {
      const store = getStore(name)
      const { blobs } = await store.list()
      for (const { key } of blobs) await store.delete(key)
    }
  })
}
