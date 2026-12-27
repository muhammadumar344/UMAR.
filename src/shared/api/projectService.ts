import type { ApiResult, Project } from '@shared/types'
import { fail, ok } from '@shared/types'
import { projects as builtIn } from '@data/projects'
import { contentService } from './contentService'

/**
 * Reads the public project list (spec 41): the catalogue in `src/data/projects.ts`
 * plus what the admin published from finished orders (task 2). Published ones
 * come first, so newly finished work leads the portfolio.
 */
const withPublished = (published: Project[]): Project[] => [...published, ...builtIn]

/** Without an answer of the server, what this browser saw last time has to do. */
const allProjects = async (): Promise<Project[]> => {
  const result = await contentService.load()
  return withPublished(result.ok ? result.data.projects : contentService.remembered().projects)
}

export const projectService = {
  /** What can be shown at once, while the server is still being asked. */
  getKnownProjects: (): Project[] => withPublished(contentService.remembered().projects),

  async getProjects(): Promise<ApiResult<Project[]>> {
    return ok(await allProjects())
  },

  async getProjectBySlug(slug: string): Promise<ApiResult<Project>> {
    // Built-in projects open at once, only published ones need the server.
    const match =
      builtIn.find((project) => project.slug === slug) ??
      (await allProjects()).find((project) => project.slug === slug)

    return match ? ok(match) : fail('not_found', `No project found for "${slug}".`)
  },

  /** Used by the case-study footer's "Next Project" link (spec 19). */
  async getNextProject(slug: string): Promise<ApiResult<Project>> {
    const projects = this.getKnownProjects()
    if (projects.length === 0) return fail('not_found', 'No projects available.')

    const index = projects.findIndex((project) => project.slug === slug)
    if (index === -1) return fail('not_found', `No project found for "${slug}".`)

    const next = projects[(index + 1) % projects.length]
    return next ? ok(next) : fail('not_found', 'No next project available.')
  },
}
