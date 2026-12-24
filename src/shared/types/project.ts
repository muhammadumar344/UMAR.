export type ProjectStatus = 'completed' | 'in-progress' | 'coming-soon'

export type ProjectCategory =
  | 'Web Application'
  | 'Website'
  | 'Landing Page'
  | 'Backend'
  | 'AI Integration'
  | '3D / Interactive'
  | 'UI/UX Design'

export interface ProjectMetric {
  label: string
  value: string
}

export interface ProjectImage {
  src: string
  alt: string
}

/**
 * Case-study prose for a project published from the admin panel.
 *
 * Static projects keep their text in the i18n message files; published ones
 * carry it inline, because the admin types it in one language at publish time.
 * `useProjectContent` hides that difference from components.
 */
export interface ProjectContent {
  summary: string
  statement: string
  overview: string
  problem: string
  solution: string
  role: string
  challenges: string[]
  process: string[]
  features: string[]
  results: ProjectMetric[]
  architecture: string
  /** One caption per gallery picture, in the same order. */
  captions?: string[]
}

/** Where a project's text comes from. */
export type ProjectSource = 'static' | 'published'

export interface Project {
  id: string
  slug: string
  /** Product name; a proper noun, so it is not translated. */
  name: string
  category: ProjectCategory
  year: string
  status: ProjectStatus
  technologies: string[]
  featured: boolean
  /** True when the project has case-study content to show. */
  hasCaseStudy: boolean
  cover: ProjectImage
  gallery: ProjectImage[]
  liveUrl?: string
  repoUrl?: string
  figmaUrl?: string
  /**
   * Self-initiated work with no client behind it. Shown as a badge on the card
   * and a note on the case study, so nobody mistakes it for a commission.
   */
  concept?: boolean

  /** 'static' reads text from i18n by id; 'published' reads `content`. */
  source: ProjectSource
  /** Present only when `source === 'published'`. */
  content?: ProjectContent
  /** Language the admin wrote `content` in. */
  contentLocale?: string
  /** Set when the project was published from a completed request. */
  requestId?: string
  publishedAt?: string
}

export interface ProjectFilter {
  category: ProjectCategory | 'all'
  /** A technology name, or the literal 'all' sentinel. */
  technology: string
}

/** What the admin fills in when publishing a completed request (task 2). */
export interface PortfolioDraft {
  name: string
  slug: string
  category: ProjectCategory
  year: string
  technologies: string
  coverUrl: string
  liveUrl: string
  repoUrl: string
  featured: boolean
  summary: string
  statement: string
  overview: string
  problem: string
  solution: string
  role: string
  challenges: string
  process: string
  features: string
  results: string
  architecture: string
}
