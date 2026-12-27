import type { VideoShape } from '../lib/video-link.ts'
import type { Project } from './project.ts'

/** A video Umar made, shown on /videos. */
export interface Video {
  id: string
  title: string
  /** One or two sentences about it. May be empty. */
  note: string
  /** Videos with the same series are kept together, e.g. "Nasiya daftari". */
  series: string
  year: number
  /** Address of the video: a page on YouTube and the like, or a file. */
  link: string
  shape: VideoShape
  /** Still picture. Empty when the provider has none. */
  poster: string
  /** A few silent seconds, played while the pointer rests on the card. */
  preview?: string
  /** Length in seconds, when known. */
  seconds?: number
  createdAt: string
}

export interface Certificate {
  id: string
  title: string
  issuer: string
  /** "2026-12-22", "2026-12" or just "2026". */
  date: string
  /** Picture of the certificate. Empty when there is only the fact. */
  image: string
  /** Where it can be checked, if there is such a page. */
  link: string
  createdAt: string
}

/** Videos shown together: the parts of a series, or one video by itself. */
export interface VideoGroup {
  key: string
  title: string
  note: string
  /** False for a single video that belongs to no series. */
  isSeries: boolean
  videos: Video[]
}

/** Everything the admin panel has added, as the server keeps it. */
export interface SiteContent {
  videos: Video[]
  certificates: Certificate[]
  /** Finished orders that were published, the newest first. */
  projects: Project[]
  /** Built-in entries that are not shown, e.g. "videos/nasiya-1". */
  hidden: string[]
}

export type ContentKind = keyof SiteContent
