import type { ApiResult, ContentKind, SiteContent } from '@shared/types'
import { StorageKeys } from '@shared/config'
import { callApi } from './callApi'
import { storageService } from './storageService'

/**
 * What the admin panel adds to the site: videos, certificates, published
 * projects, and the list of built-in entries to leave out. Every change answers
 * with the whole new state, so there is nothing to reload afterwards.
 */

const emptyContent = (): SiteContent => ({
  videos: [],
  certificates: [],
  projects: [],
  hidden: [],
})

/** The answer of this visit, shared by everything on the page that needs it. */
let answer: Promise<ApiResult<SiteContent>> | null = null

const remember = (result: ApiResult<SiteContent>): ApiResult<SiteContent> => {
  if (result.ok) {
    storageService.write(StorageKeys.content, result.data)
    answer = Promise.resolve(result)
  }
  return result
}

export const contentService = {
  /**
   * What this browser saw last time. It is shown while the answer of the server
   * is on its way, so that the page does not jump on every visit.
   */
  remembered(): SiteContent {
    const stored = storageService.read<SiteContent>(StorageKeys.content, emptyContent())
    return { ...emptyContent(), ...(stored.ok ? stored.data : {}) }
  },

  /** Asks the server once per visit, whoever needs it first. */
  load(): Promise<ApiResult<SiteContent>> {
    answer ??= callApi<SiteContent>('/api/content').then((result) => {
      // After a failure the next page tries again.
      if (!result.ok) answer = null
      return remember(result)
    })
    return answer
  },

  /** Adds an entry, or saves a changed one when its id is already there. */
  async save(kind: ContentKind, entry: object): Promise<ApiResult<SiteContent>> {
    return remember(
      await callApi<SiteContent>(`/api/content/${kind}`, {
        method: 'POST',
        body: entry,
        admin: true,
      }),
    )
  },

  async remove(kind: ContentKind, id: string): Promise<ApiResult<SiteContent>> {
    return remember(
      await callApi<SiteContent>(`/api/content/${kind}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        admin: true,
      }),
    )
  },
}
