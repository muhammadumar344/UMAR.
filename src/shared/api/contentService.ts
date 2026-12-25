import type { ApiResult, ContentKind, SiteContent } from '@shared/types'
import { StorageKeys } from '@shared/config'
import { callContentApi } from './contentApi'
import { storageService } from './storageService'

/**
 * What the admin panel adds to the site: videos, certificates, and the list of
 * built-in entries to leave out. Every change answers with the whole new state,
 * so there is nothing to reload afterwards.
 */

const emptyContent = (): SiteContent => ({ videos: [], certificates: [], hidden: [] })

const remember = (result: ApiResult<SiteContent>): ApiResult<SiteContent> => {
  if (result.ok) storageService.write(StorageKeys.content, result.data)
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

  async load(): Promise<ApiResult<SiteContent>> {
    return remember(await callContentApi<SiteContent>('/api/content'))
  },

  /** Adds an entry, or saves a changed one when its id is already there. */
  async save(kind: ContentKind, entry: object): Promise<ApiResult<SiteContent>> {
    return remember(
      await callContentApi<SiteContent>(`/api/content/${kind}`, {
        method: 'POST',
        body: entry,
        admin: true,
      }),
    )
  },

  async remove(kind: ContentKind, id: string): Promise<ApiResult<SiteContent>> {
    return remember(
      await callContentApi<SiteContent>(`/api/content/${kind}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        admin: true,
      }),
    )
  },
}
