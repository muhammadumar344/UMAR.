import type { Video, VideoGroup } from '../types/content.ts'

/** "5-qism", "Часть 5", "Part 5": the number of the part. */
const partOf = (title: string): number | null => {
  const match =
    /(\d+)\s*[-–]?\s*(?:qism|часть|серия|part)/i.exec(title) ??
    /(?:qism|часть|серия|part)\s*(\d+)/i.exec(title)
  return match?.[1] ? Number(match[1]) : null
}

const inOrder = (a: Video, b: Video): number => {
  const [first, second] = [partOf(a.title), partOf(b.title)]
  if (first !== null && second !== null && first !== second) return first - second
  return a.createdAt.localeCompare(b.createdAt)
}

const newest = (group: VideoGroup): string =>
  group.videos.reduce((last, video) => (video.createdAt > last ? video.createdAt : last), '')

const seriesKey = (series: string): string => series.trim().replace(/\s+/g, ' ').toLowerCase()

/**
 * Puts the parts of a series together. A video without a series is a group of
 * its own. The group that got something new last comes first.
 */
export const groupVideos = (videos: Video[]): VideoGroup[] => {
  const groups = new Map<string, Video[]>()

  for (const video of videos) {
    const key = seriesKey(video.series) || video.id
    groups.set(key, [...(groups.get(key) ?? []), video])
  }

  return [...groups]
    .map(([key, members]): VideoGroup => {
      const ordered = members.sort(inOrder)
      const first = ordered[0]
      const series = first?.series.trim() ?? ''
      return {
        key,
        title: (series || first?.title) ?? '',
        note: ordered.find((video) => video.note)?.note ?? '',
        isSeries: series !== '',
        videos: ordered,
      }
    })
    .sort((a, b) => newest(b).localeCompare(newest(a)))
}

/** The video itself, its group, and what stands on either side of it. */
export const neighbours = (groups: VideoGroup[], id: string) => {
  for (const group of groups) {
    const at = group.videos.findIndex((video) => video.id === id)
    const video = group.videos[at]
    if (video) return { video, group, previous: group.videos[at - 1], next: group.videos[at + 1] }
  }
  return null
}

/** The first videos that fill one row of so many places. A wide one takes two. */
export const fillRow = (videos: Video[], places: number): Video[] => {
  let left = places

  return videos.filter(({ shape }) => {
    const width = shape === 'wide' ? 2 : 1
    if (width > left) return false
    left -= width
    return true
  })
}

/** 65 -> "1:05" */
export const formatLength = (seconds: number): string => {
  const whole = Math.round(seconds)
  const minutes = Math.floor(whole / 60)
  const rest = String(whole % 60).padStart(2, '0')
  if (minutes < 60) return `${minutes}:${rest}`
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${rest}`
}
