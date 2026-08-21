import type { ApiResult, PortfolioDraft, Project, ProjectMetric } from '@shared/types'
import { fail, ok } from '@shared/types'
import { StorageKeys } from '@shared/config'
import { createId } from '@shared/lib/id'
import { storageService } from './storageService'

/**
 * Projects published to the public portfolio from the admin panel (task 2).
 *
 * Stored separately from the static `src/data/projects.ts` list so the two never
 * fight: `projectService` merges them at read time. Mirrors the eventual
 * REST endpoints:
 *
 *   GET    /api/portfolio        -> getPublished
 *   POST   /api/portfolio        -> publish
 *   DELETE /api/portfolio/:id    -> unpublish
 */

const STORAGE_KEY = `${StorageKeys.requests}:portfolio`

const readAll = (): Project[] => {
  const result = storageService.read<Project[]>(STORAGE_KEY, [])
  return result.ok ? result.data : []
}

/** "Speed of input | Fast" per line -> { label, value }. */
const parseResults = (raw: string): ProjectMetric[] =>
  raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label = '', value = ''] = line.split('|').map((part) => part.trim())
      return { label, value }
    })
    .filter((metric) => metric.label.length > 0)

const parseList = (raw: string): string[] =>
  raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

/** Lowercase, dashed, and safe to put in a URL. */
export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

export const portfolioService = {
  async getPublished(): Promise<ApiResult<Project[]>> {
    return ok(readAll())
  },

  /** Turns an approved draft into a public portfolio entry. */
  async publish(
    draft: PortfolioDraft,
    meta: { requestId?: string; locale: string },
  ): Promise<ApiResult<Project>> {
    const slug = toSlug(draft.slug || draft.name)

    if (!slug) {
      return fail('validation', 'A project needs a name.')
    }

    const existing = readAll()

    if (existing.some((project) => project.slug === slug)) {
      return fail('validation', 'A published project already uses that link.')
    }

    const project: Project = {
      id: createId('proj'),
      slug,
      name: draft.name.trim(),
      category: draft.category,
      year: draft.year,
      status: 'completed',
      technologies: draft.technologies
        .split(',')
        .map((tech) => tech.trim())
        .filter(Boolean),
      featured: draft.featured,
      hasCaseStudy: draft.overview.trim().length > 0,
      cover: { src: draft.coverUrl.trim(), alt: draft.name.trim() },
      gallery: [],
      source: 'published',
      contentLocale: meta.locale,
      publishedAt: new Date().toISOString(),
      content: {
        summary: draft.summary.trim(),
        statement: draft.statement.trim() || draft.summary.trim(),
        overview: draft.overview.trim(),
        problem: draft.problem.trim(),
        solution: draft.solution.trim(),
        role: draft.role.trim(),
        challenges: parseList(draft.challenges),
        process: parseList(draft.process),
        features: parseList(draft.features),
        results: parseResults(draft.results),
        architecture: draft.architecture.trim(),
      },
    }

    // Optional fields are omitted rather than stored as empty strings, so the
    // UI's `v-if` checks stay meaningful.
    if (draft.liveUrl.trim()) project.liveUrl = draft.liveUrl.trim()
    if (draft.repoUrl.trim()) project.repoUrl = draft.repoUrl.trim()
    if (meta.requestId) project.requestId = meta.requestId

    const saved = storageService.write(STORAGE_KEY, [project, ...existing])
    if (!saved.ok) return saved

    return ok(project)
  },

  async unpublish(id: string): Promise<ApiResult<string>> {
    const remaining = readAll().filter((project) => project.id !== id)

    const saved = storageService.write(STORAGE_KEY, remaining)
    if (!saved.ok) return saved

    return ok(id)
  },

  /** True once a request has already been turned into a portfolio entry. */
  isRequestPublished(requestId: string): boolean {
    return readAll().some((project) => project.requestId === requestId)
  },
}
