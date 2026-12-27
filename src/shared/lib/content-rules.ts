import { line, text } from './clean-text.ts'
import { parseVideoLink, type VideoShape } from './video-link.ts'
import type { Certificate, Video } from '../types/content.ts'
import type { Project, ProjectCategory, ProjectMetric } from '../types/project.ts'

/**
 * The rules for everything the admin panel saves. The form checks itself with
 * them before sending, and the server applies them again to what arrives.
 *
 * What comes in is not trusted: texts are trimmed and cut, addresses must be
 * plain http(s) or a file uploaded to this site, and unknown fields are dropped.
 */

export type Cleaned<T> = { ok: true; value: T } | { ok: false; field: string }

type Raw = Record<string, unknown>

const isRaw = (value: unknown): value is Raw => typeof value === 'object' && value !== null

const web = (value: unknown): string => {
  const address = line(value, 600)
  try {
    return /^https?:$/.test(new URL(address).protocol) ? address : ''
  } catch {
    return ''
  }
}

const MEDIA = /^\/api\/media\/(med_[a-z0-9_]{8,60})$/

/** A file uploaded to this site, or an address somewhere else. */
const file = (value: unknown): string => {
  const address = line(value, 600)
  return MEDIA.test(address) ? address : web(value)
}

const id = (value: unknown, prefix: string): string => {
  const given = line(value, 60)
  return new RegExp(`^${prefix}_[a-z0-9-]{8,50}$`).test(given)
    ? given
    : `${prefix}_${crypto.randomUUID()}`
}

const moment = (value: unknown, now: Date): string => {
  const given = new Date(line(value, 40))
  return Number.isNaN(given.getTime()) ? now.toISOString() : given.toISOString()
}

const SHAPES: VideoShape[] = ['wide', 'tall', 'square']

export const cleanVideo = (payload: unknown, now: Date): Cleaned<Video> => {
  if (!isRaw(payload)) return { ok: false, field: 'title' }

  const title = line(payload['title'], 120)
  if (!title) return { ok: false, field: 'title' }

  const link = parseVideoLink(typeof payload['link'] === 'string' ? payload['link'] : '')
  if (!link) return { ok: false, field: 'link' }

  const year = Number(payload['year'])
  const seconds = Math.round(Number(payload['seconds']))
  const shape = SHAPES.find((entry) => entry === payload['shape'])
  const preview = file(payload['preview'])

  return {
    ok: true,
    value: {
      id: id(payload['id'], 'vid'),
      title,
      note: text(payload['note'], 600),
      series: line(payload['series'], 80),
      year: Number.isInteger(year) && year > 2000 && year < 2100 ? year : now.getFullYear(),
      link: link.url,
      shape: shape ?? link.shape,
      poster: file(payload['poster']) || (link.poster ?? ''),
      ...(preview && { preview }),
      ...(seconds > 0 && seconds < 36_000 && { seconds }),
      createdAt: moment(payload['createdAt'], now),
    },
  }
}

/** "2026", "2026-12" or "2026-12-22", and the day has to exist. */
const isDate = (value: string): boolean => {
  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value)
  if (!match) return false

  const [, year = '', month = '01', day = '01'] = match
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(`${year}-${month}-${day}`)
}

export const cleanCertificate = (payload: unknown, now: Date): Cleaned<Certificate> => {
  if (!isRaw(payload)) return { ok: false, field: 'title' }

  const title = line(payload['title'], 140)
  const issuer = line(payload['issuer'], 120)
  const date = line(payload['date'], 10)
  if (!title) return { ok: false, field: 'title' }
  if (!issuer) return { ok: false, field: 'issuer' }
  if (!isDate(date)) return { ok: false, field: 'date' }

  return {
    ok: true,
    value: {
      id: id(payload['id'], 'cert'),
      title,
      issuer,
      date,
      image: file(payload['image']),
      link: web(payload['link']),
      createdAt: moment(payload['createdAt'], now),
    },
  }
}

export const projectCategories: ProjectCategory[] = [
  'Web Application',
  'Website',
  'Landing Page',
  'Backend',
  'AI Integration',
  '3D / Interactive',
  'UI/UX Design',
]

/** Lowercase, dashed, and safe to put in a URL. */
export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-|-$/g, '')

/** One entry per line, as it is typed into a text field. */
const lines = (value: unknown): string[] =>
  text(value, 6000)
    .split('\n')
    .map((entry) => line(entry, 600))
    .filter(Boolean)

/** "Speed of input | Fast" per line -> { label, value }. */
const metrics = (value: unknown): ProjectMetric[] =>
  lines(value)
    .map((entry) => {
      const [label = '', result = ''] = entry.split('|').map((part) => part.trim())
      return { label, value: result }
    })
    .filter(({ label }) => label !== '')

/** An address the way people type it: "usta-mebel.uz" is as good as the full one. */
const typed = (value: unknown): { url: string; isWrong: boolean } => {
  const given = line(value, 600)
  if (!given) return { url: '', isWrong: false }

  const url = web(/^[a-z][a-z0-9+.-]*:/i.test(given) ? given : `https://${given}`)
  const isReal = url !== '' && !/\s/.test(url) && new URL(url).hostname.includes('.')
  return { url: isReal ? url : '', isWrong: !isReal }
}

/**
 * A finished order as a project of the portfolio. What comes in is the form of
 * the admin panel (PortfolioDraft), with the order and the language it is about.
 */
export const cleanProject = (payload: unknown, now: Date): Cleaned<Project> => {
  if (!isRaw(payload)) return { ok: false, field: 'name' }

  const name = line(payload['name'], 120)
  if (name.length < 2) return { ok: false, field: 'name' }

  const summary = line(payload['summary'], 200)
  if (summary.length < 5) return { ok: false, field: 'summary' }

  const cover = file(payload['coverUrl'])
    ? { url: file(payload['coverUrl']), isWrong: false }
    : typed(payload['coverUrl'])
  const live = typed(payload['liveUrl'])
  const repo = typed(payload['repoUrl'])
  if (cover.isWrong) return { ok: false, field: 'coverUrl' }
  if (live.isWrong) return { ok: false, field: 'liveUrl' }
  if (repo.isWrong) return { ok: false, field: 'repoUrl' }

  const entryId = id(payload['id'], 'proj')
  const overview = text(payload['overview'], 6000)
  const requestId = /^req_[a-z0-9-]{8,60}$/.exec(line(payload['requestId'], 80))?.[0]

  return {
    ok: true,
    value: {
      id: entryId,
      // A name in Cyrillic leaves nothing to make an address of.
      slug: toSlug(line(payload['slug'], 80)) || toSlug(name) || `loyiha-${entryId.slice(5, 13)}`,
      name,
      category:
        projectCategories.find((known) => known === payload['category']) ?? 'Web Application',
      year: line(payload['year'], 20) || String(now.getFullYear()),
      status: 'completed',
      technologies: line(payload['technologies'], 600)
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
      featured: payload['featured'] === true,
      hasCaseStudy: overview !== '',
      cover: { src: cover.url, alt: name },
      gallery: [],
      // Left out rather than empty, so that the buttons for them stay hidden.
      ...(live.url && { liveUrl: live.url }),
      ...(repo.url && { repoUrl: repo.url }),
      source: 'published',
      content: {
        summary,
        statement: line(payload['statement'], 400) || summary,
        overview,
        problem: text(payload['problem'], 6000),
        solution: text(payload['solution'], 6000),
        role: line(payload['role'], 400),
        challenges: lines(payload['challenges']),
        process: lines(payload['process']),
        features: lines(payload['features']),
        results: metrics(payload['results']),
        architecture: text(payload['architecture'], 6000),
      },
      contentLocale: line(payload['locale'], 5),
      ...(requestId && { requestId }),
      publishedAt: moment(payload['publishedAt'], now),
    },
  }
}

/** The uploaded files an entry uses, so that they can go when it goes. */
export const mediaIds = (entry: object): string[] =>
  Object.values(entry).flatMap((value: unknown) => {
    if (isRaw(value)) return mediaIds(value)
    const match = typeof value === 'string' ? MEDIA.exec(value) : null
    return match?.[1] ? [match[1]] : []
  })

/** "videos/nasiya-1": the name of a built-in entry in the list of hidden ones. */
export const isHideable = (value: unknown): value is string =>
  typeof value === 'string' && /^(videos|certificates)\/[a-z0-9-]{2,60}$/.test(value)
