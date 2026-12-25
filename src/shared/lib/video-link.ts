/**
 * Turns the address of a video into what the site needs to play it.
 *
 * Whoever adds a video pastes whatever the "share" button gave them, so every
 * usual spelling of a link has to work. Anything that is not clearly a video
 * returns null and the form says so, instead of saving a player that never opens.
 */

export type VideoProvider = 'youtube' | 'vimeo' | 'instagram' | 'tiktok' | 'telegram' | 'file'

export type VideoShape = 'wide' | 'tall' | 'square'

export interface VideoLink {
  provider: VideoProvider
  id: string
  /** The page of the video, for "open there" links. For files, the file itself. */
  url: string
  /** Address for an iframe. Missing for files, which play in a <video>. */
  embedUrl?: string
  shape: VideoShape
  /** A still picture the provider gives away freely. */
  poster?: string
}

const FILE = /\.(mp4|webm|mov|m4v)$/i
/** Uploaded in the admin panel, or one that comes with the site. */
const OWN = /^\/(api\/media\/[a-z0-9_-]+|films\/[a-z0-9-]+\.mp4)$/i

const toUrl = (input: string): URL | null => {
  const text = input.trim()
  if (!text || text.startsWith('/')) return null

  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

const youtube = (host: string, path: string[], url: URL): VideoLink | null => {
  const short = path[0] === 'shorts'
  const id =
    host === 'youtu.be'
      ? path[0]
      : path[0] === 'watch'
        ? url.searchParams.get('v')
        : ['shorts', 'embed', 'live', 'v'].includes(path[0] ?? '')
          ? path[1]
          : null

  if (!id || !/^[\w-]{11}$/.test(id)) return null

  return {
    provider: 'youtube',
    id,
    url: short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
    shape: short ? 'tall' : 'wide',
    // The larger one is 4:3: it puts black bars around a wide video.
    poster: `https://i.ytimg.com/vi/${id}/${short ? 'hqdefault' : 'mqdefault'}.jpg`,
  }
}

const vimeo = (path: string[], url: URL): VideoLink | null => {
  const at = path.findIndex((part) => /^\d{6,}$/.test(part))
  const id = path[at]
  if (!id) return null

  // An unlisted video carries a second, secret part. Without it nothing plays.
  const after = path[at + 1]
  const secret = url.searchParams.get('h') ?? (after && /^[a-f0-9]{8,}$/.test(after) ? after : null)
  const query = secret ? `?h=${encodeURIComponent(secret)}` : ''

  return {
    provider: 'vimeo',
    id,
    url: `https://vimeo.com/${id}${secret ? `/${secret}` : ''}`,
    embedUrl: `https://player.vimeo.com/video/${id}${query}`,
    shape: 'wide',
  }
}

const instagram = (path: string[]): VideoLink | null => {
  const at = path.findIndex((part) => ['reel', 'reels', 'p', 'tv'].includes(part))
  const id = path[at + 1]
  if (at === -1 || !id || !/^[\w-]{6,}$/.test(id)) return null

  const kind = path[at] === 'p' ? 'p' : path[at] === 'tv' ? 'tv' : 'reel'
  const url = `https://www.instagram.com/${kind}/${id}/`

  return { provider: 'instagram', id, url, embedUrl: `${url}embed/`, shape: 'tall' }
}

const tiktok = (path: string[], url: URL): VideoLink | null => {
  const id = path[path.indexOf('video') + 1]
  if (!path.includes('video') || !id || !/^\d{15,}$/.test(id)) return null

  return {
    provider: 'tiktok',
    id,
    url: `https://www.tiktok.com${url.pathname}`,
    embedUrl: `https://www.tiktok.com/player/v1/${id}`,
    shape: 'tall',
  }
}

const telegram = (path: string[]): VideoLink | null => {
  const [channel, post] = path[0] === 's' ? path.slice(1) : path
  // Private channels (t.me/c/…, t.me/+…) cannot be shown on another site.
  if (!channel || !post || !/^[a-z]\w{3,}$/i.test(channel) || !/^\d+$/.test(post)) return null

  const url = `https://t.me/${channel}/${post}`
  return {
    provider: 'telegram',
    id: `${channel}/${post}`,
    url,
    embedUrl: `${url}?embed=1`,
    shape: 'wide',
  }
}

export const parseVideoLink = (input: string): VideoLink | null => {
  const text = input.trim()

  if (OWN.test(text)) {
    return { provider: 'file', id: text.split('/').pop() ?? '', url: text, shape: 'wide' }
  }

  const url = toUrl(text)
  if (!url) return null

  const host = url.hostname.toLowerCase().replace(/^(www|m|mobile|music)\./, '')
  const path = url.pathname.split('/').filter(Boolean)

  switch (host) {
    case 'youtube.com':
    case 'youtube-nocookie.com':
    case 'youtu.be':
      return youtube(host, path, url)
    case 'vimeo.com':
    case 'player.vimeo.com':
      return vimeo(path, url)
    case 'instagram.com':
      return instagram(path)
    case 'tiktok.com':
      return tiktok(path, url)
    case 't.me':
    case 'telegram.me':
      return telegram(path)
    default:
      return FILE.test(url.pathname)
        ? { provider: 'file', id: url.href, url: url.href, shape: 'wide' }
        : null
  }
}
