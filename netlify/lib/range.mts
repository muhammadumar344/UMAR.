/**
 * Which bytes to send back when a player asks for a piece of a video.
 *
 * A video is kept in parts, because one request may not carry more than about
 * 4.5 MB. An answer never crosses the end of a part: the player gets what is
 * left of the part it asked about and then asks again. Every browser does.
 */
export type RangeAnswer =
  | { kind: 'whole' }
  | { kind: 'impossible' }
  | { kind: 'part'; part: number; start: number; end: number }

export const readRange = (header: string | null, size: number, partSize: number): RangeAnswer => {
  if (!header?.startsWith('bytes=')) return { kind: 'whole' }

  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  const from = match?.[1] ?? ''
  const to = match?.[2] ?? ''
  if (!match || (!from && !to)) return { kind: 'impossible' }

  // "-500" means the last 500 bytes
  const start = from ? Number(from) : Math.max(0, size - Number(to))
  const last = from && to ? Math.min(Number(to), size - 1) : size - 1
  if (start >= size || last < start) return { kind: 'impossible' }

  const part = Math.floor(start / partSize)
  return { kind: 'part', part, start, end: Math.min(last, (part + 1) * partSize - 1) }
}
