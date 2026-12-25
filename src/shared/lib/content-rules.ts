import { parseVideoLink, type VideoShape } from './video-link.ts'
import type { Certificate, Video } from '../types/content.ts'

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

const line = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

/** Longer text: line breaks stay. */
const text = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\r/g, '').trim().slice(0, max) : ''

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
