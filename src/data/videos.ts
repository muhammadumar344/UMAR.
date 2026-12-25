import type { VideoShape } from '@shared/lib/video-link.ts'

/**
 * The videos that come with the site. Their files are in /public/videos:
 * `<id>.mp4`, a silent taste `<id>-qisqa.mp4` and stills `<id>-720|360.webp`.
 * Names and descriptions are `videos.items.<id>` in the message files.
 *
 * Videos added in the admin panel are not here, they are kept by the server.
 */
export interface BuiltInVideo {
  id: string
  /** Key under `videos.series`. */
  series?: string
  year: number
  shape: VideoShape
  seconds: number
  createdAt: string
}

/** The five were put up together; this keeps the parts of the series in order. */
const added = (minute: number): string => `2026-12-24T12:0${minute}:00.000Z`

const tall = (id: string, seconds: number, createdAt: string, series?: string): BuiltInVideo => ({
  id,
  year: 2026,
  shape: 'tall',
  seconds,
  createdAt,
  ...(series && { series }),
})

export const videos: BuiltInVideo[] = [
  tall('nasiya-1', 51, added(1), 'nasiya'),
  tall('nasiya-2', 47, added(2), 'nasiya'),
  tall('nasiya-3', 36, added(3), 'nasiya'),
  tall('nasiya-4', 41, added(4), 'nasiya'),
  tall('wrapped-2026', 37, added(0)),
]
