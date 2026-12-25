import { getStore } from '@netlify/blobs'

/**
 * Uploaded films and pictures.
 *
 * One request may carry about 4.5 MB, so a file is cut into parts: `<id>/0`,
 * `<id>/1` and so on. `<id>/about` is written last, and only when every part is
 * there; until then the file does not exist for visitors.
 */

export const PART_SIZE = 3 * 1024 * 1024
export const MAX_PARTS = 24

export const MEDIA_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'image/webp',
  'image/jpeg',
  'image/png',
]

export interface MediaFile {
  type: string
  size: number
}

/** `med_<time in base 36>_<random>`: the name says when the upload began. */
const ID = /^med_([a-z0-9]{6,12})_[a-z0-9]{8,40}$/

export const isMediaId = (id: string): boolean => ID.test(id)

const DAY = 24 * 60 * 60 * 1000

const isForgotten = (id: string, now: number): boolean => {
  const started = parseInt(ID.exec(id)?.[1] ?? '', 36)
  return !(now - started < DAY)
}

export const mediaStore = () => getStore({ name: 'media', consistency: 'strong' })

export const removeMedia = async (id: string): Promise<void> => {
  const store = mediaStore()
  // The description goes first: from then on nobody is sent half a film.
  await store.delete(`${id}/about`)
  const { blobs } = await store.list({ prefix: `${id}/` })
  await Promise.all(blobs.map(({ key }) => store.delete(key)))
}

/**
 * Removes the files no entry uses: at once when an entry has just let go of
 * them, after a day when an upload was started and never saved.
 */
export const sweepMedia = async (used: string[], released: string[], now: number) => {
  const { blobs } = await mediaStore().list()
  const stored = new Set(blobs.map(({ key }) => key.split('/')[0] ?? ''))

  await Promise.all(
    [...stored]
      .filter((id) => !used.includes(id) && (released.includes(id) || isForgotten(id, now)))
      .map(removeMedia),
  )
}
