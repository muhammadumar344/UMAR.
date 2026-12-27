import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'
import {
  cleanCertificate,
  cleanProject,
  cleanVideo,
  isHideable,
  mediaIds,
  type Cleaned,
} from '../../src/shared/lib/content-rules.ts'
import type { Certificate, SiteContent, Video } from '../../src/shared/types/content.ts'
import type { Project } from '../../src/shared/types/project.ts'
import { readBody, refuseStranger } from '../lib/admin.mts'
import { sweepMedia } from '../lib/media.mts'
import { fail, ok } from '../lib/shared.mts'

/**
 * What the admin panel adds to the site without a new deploy: videos,
 * certificates, and projects made of finished orders.
 *
 *   GET     /api/content             public. Everything, in one answer.
 *   POST    /api/content/:kind       admin. Adds an entry, or saves a changed one.
 *   DELETE  /api/content/:kind?id=   admin. Removes an entry and the files only it used.
 *
 * Kinds are videos, certificates, projects and hidden. The last one names the
 * built-in entries (the ones in src/data) that the site should not show.
 *
 * Every entry is kept under a key of its own, `videos/vid_…`. There is no shared
 * list to rewrite, so two tabs of the admin panel cannot undo each other.
 */

const store = () => getStore({ name: 'content', consistency: 'strong' })

type Entry = Video | Certificate | Project

const addedAt = (entry: Entry): string =>
  ('createdAt' in entry ? entry.createdAt : entry.publishedAt) ?? ''

const readAll = async (): Promise<SiteContent> => {
  const { blobs } = await store().list()

  const entries = await Promise.all(
    blobs
      .filter(({ key }) => !key.startsWith('hidden/'))
      .map(async ({ key }) => ({
        kind: key.split('/')[0],
        entry: (await store().get(key, { type: 'json' })) as Entry | null,
      })),
  )

  const newestFirst = <T extends Entry>(kind: string): T[] =>
    entries
      .filter((item) => item.kind === kind && item.entry !== null)
      .map((item) => item.entry as T)
      .sort((a, b) => addedAt(b).localeCompare(addedAt(a)))

  return {
    videos: newestFirst<Video>('videos'),
    certificates: newestFirst<Certificate>('certificates'),
    projects: newestFirst<Project>('projects'),
    hidden: blobs
      .filter(({ key }) => key.startsWith('hidden/'))
      .map(({ key }) => key.slice('hidden/'.length)),
  }
}

const clean = (kind: string, payload: unknown): Cleaned<{ id: string }> => {
  const now = new Date()

  switch (kind) {
    case 'videos':
      return cleanVideo(payload, now)
    case 'certificates':
      return cleanCertificate(payload, now)
    case 'projects':
      return cleanProject(payload, now)
    case 'hidden': {
      const id = (payload as { id?: unknown } | null)?.id
      return isHideable(id) ? { ok: true, value: { id } } : { ok: false, field: 'id' }
    }
    default:
      return { ok: false, field: 'kind' }
  }
}

/** Two projects under one address: only the first could be opened. */
const isTaken = (content: SiteContent, { id, slug }: Project): boolean =>
  content.projects.some((project) => project.slug === slug && project.id !== id)

/** Whoever asks gets the state of this moment, never a kept copy. */
const answer = (content: SiteContent): Response => {
  const response = ok(content)
  response.headers.set('cache-control', 'no-store')
  return response
}

/** The new state of the site, after the files nobody needs any more are gone. */
const finish = async (before: SiteContent): Promise<Response> => {
  const after = await readAll()

  try {
    await sweepMedia(mediaIds(after), mediaIds(before), Date.now())
  } catch (error) {
    // The change itself is saved. What is left over goes with the next one.
    console.error('[content] cleaning up failed', error)
  }

  return answer(after)
}

export default async (request: Request, context: Context): Promise<Response> => {
  if (request.method === 'GET') return answer(await readAll())

  const refusal = refuseStranger(request)
  if (refusal) return refusal

  const kind = context.params['kind'] ?? ''

  if (request.method === 'POST') {
    const cleaned = clean(kind, await readBody(request))
    if (!cleaned.ok) return fail(400, 'validation', cleaned.field)

    const before = await readAll()
    if (kind === 'projects' && isTaken(before, cleaned.value as Project)) {
      return fail(409, 'validation', 'slug')
    }

    await store().setJSON(`${kind}/${cleaned.value.id}`, cleaned.value)
    return finish(before)
  }

  if (request.method === 'DELETE') {
    const id = new URL(request.url).searchParams.get('id') ?? ''
    if (!/^(videos|certificates|projects|hidden)$/.test(kind) || !id) {
      return fail(400, 'validation', 'id')
    }

    const before = await readAll()
    await store().delete(`${kind}/${id}`)
    return finish(before)
  }

  return fail(405, 'unknown', 'Method not allowed.')
}

export const config: Config = {
  path: ['/api/content', '/api/content/:kind'],
}
