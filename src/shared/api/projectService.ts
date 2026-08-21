import type { ApiResult, Project } from '@shared/types'
import { fail, ok } from '@shared/types'
import { projects as staticProjects } from '@data/projects'
import { portfolioService } from './portfolioService'

/**
 * Reads the public project list (spec 41).
 *
 * The list is the static catalogue in `src/data/projects.ts` plus anything the
 * admin published from a completed request (task 2). Published entries come
 * first so newly finished work leads the portfolio.
 */
const allProjects = async (): Promise<Project[]> => {
  const published = await portfolioService.getPublished()
  const publishedProjects = published.ok ? published.data : []

  return [...publishedProjects, ...staticProjects]
}

export const projectService = {
  async getProjects(): Promise<ApiResult<Project[]>> {
    return ok(await allProjects())
  },

  async getFeaturedProjects(): Promise<ApiResult<Project[]>> {
    const projects = await allProjects()
    return ok(projects.filter((project) => project.featured))
  },

  async getProjectBySlug(slug: string): Promise<ApiResult<Project>> {
    const projects = await allProjects()
    const match = projects.find((project) => project.slug === slug)

    return match ? ok(match) : fail('not_found', `No project found for "${slug}".`)
  },

  /** Used by the case-study footer's "Next Project" link (spec 19). */
  async getNextProject(slug: string): Promise<ApiResult<Project>> {
    const projects = await allProjects()
    if (projects.length === 0) return fail('not_found', 'No projects available.')

    const index = projects.findIndex((project) => project.slug === slug)
    if (index === -1) return fail('not_found', `No project found for "${slug}".`)

    const next = projects[(index + 1) % projects.length]
    return next ? ok(next) : fail('not_found', 'No next project available.')
  },
}
