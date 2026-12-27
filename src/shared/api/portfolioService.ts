import type { ApiResult, PortfolioDraft, Project, SiteContent } from '@shared/types'
import { fail, ok } from '@shared/types'
import { cleanProject } from '@shared/lib/content-rules.ts'
import { projects as builtIn } from '@data/projects'
import { contentService } from './contentService'

/**
 * Projects published to the public portfolio from the admin panel (task 2).
 *
 * They live on the server beside the videos and certificates (content.mts),
 * apart from the ones in `src/data/projects.ts`; `projectService` puts both
 * together.
 */
export const portfolioService = {
  async getPublished(): Promise<ApiResult<Project[]>> {
    const result = await contentService.load()
    return result.ok ? ok(result.data.projects) : result
  },

  /** Puts a finished order on the site. A refusal names the field that is wrong. */
  async publish(
    draft: PortfolioDraft,
    meta: { requestId?: string; locale: string },
  ): Promise<ApiResult<SiteContent>> {
    const entry = { ...draft, ...meta }

    // The server checks the same again, and its own projects for the address.
    const cleaned = cleanProject(entry, new Date())
    if (!cleaned.ok) return fail('validation', cleaned.field)
    if (builtIn.some(({ slug }) => slug === cleaned.value.slug)) return fail('validation', 'slug')

    return contentService.save('projects', entry)
  },

  unpublish: (id: string): Promise<ApiResult<SiteContent>> => contentService.remove('projects', id),
}
