import type { ApiResult, ProjectRequest, ProjectRequestDraft, RequestStatus } from '@shared/types'
import { fail, ok } from '@shared/types'
import { StorageKeys } from '@shared/config'
import { createId } from '@shared/lib/id'
import { callApi } from './callApi'
import { storageService } from './storageService'

/**
 * Project requests (spec 25), kept by netlify/functions/requests.mts, which also
 * pings Telegram.
 */

/**
 * Plain `vite dev` has no server. There the orders stay in this browser, so that
 * the form and the panel can still be tried. Never on the real site: a visitor
 * would read "sent" and the order would reach nobody.
 */
const staysHere = (result: ApiResult<unknown>): boolean =>
  import.meta.env.DEV && !result.ok && result.error.code === 'network'

const readLocal = (): ProjectRequest[] => {
  const result = storageService.read<ProjectRequest[]>(StorageKeys.requests, [])
  return result.ok ? result.data : []
}

export const requestService = {
  async createRequest(draft: ProjectRequestDraft): Promise<ApiResult<ProjectRequest>> {
    const result = await callApi<ProjectRequest>('/api/requests', { method: 'POST', body: draft })
    if (!staysHere(result)) return result

    const now = new Date().toISOString()
    const entry: ProjectRequest = {
      ...draft,
      id: createId('req'),
      status: 'new',
      createdAt: now,
      updatedAt: now,
    }

    const saved = storageService.write(StorageKeys.requests, [entry, ...readLocal()])
    if (!saved.ok) return saved

    return ok(entry)
  },

  async getRequests(): Promise<ApiResult<ProjectRequest[]>> {
    const result = await callApi<ProjectRequest[]>('/api/requests', { admin: true })
    return staysHere(result) ? ok(readLocal()) : result
  },

  async getRequestById(id: string): Promise<ApiResult<ProjectRequest>> {
    const all = await this.getRequests()
    if (!all.ok) return all

    const match = all.data.find((entry) => entry.id === id)
    return match ? ok(match) : fail('not_found', 'That request no longer exists.')
  },

  async updateRequestStatus(id: string, status: RequestStatus): Promise<ApiResult<ProjectRequest>> {
    const result = await callApi<ProjectRequest>('/api/requests', {
      method: 'PATCH',
      body: { id, status },
      admin: true,
    })
    if (!staysHere(result)) return result

    const all = readLocal()
    const index = all.findIndex((entry) => entry.id === id)
    const existing = all[index]

    if (index === -1 || !existing) {
      return fail('not_found', 'That request no longer exists.')
    }

    const updated: ProjectRequest = { ...existing, status, updatedAt: new Date().toISOString() }
    all[index] = updated

    const saved = storageService.write(StorageKeys.requests, all)
    if (!saved.ok) return saved

    return ok(updated)
  },

  /** Keeps a half-finished multi-step form alive across a refresh (spec 24). */
  saveDraft(draft: ProjectRequestDraft): void {
    storageService.write(StorageKeys.requestDraft, draft)
  },

  readDraft(): ProjectRequestDraft | null {
    const result = storageService.read<ProjectRequestDraft | null>(StorageKeys.requestDraft, null)
    return result.ok ? result.data : null
  },

  clearDraft(): void {
    storageService.remove(StorageKeys.requestDraft)
  },
}
