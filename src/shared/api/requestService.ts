import type { ApiResult, ProjectRequest, ProjectRequestDraft, RequestStatus } from '@shared/types'
import { fail, ok } from '@shared/types'
import { StorageKeys, env } from '@shared/config'
import { createId } from '@shared/lib/id'
import { storageService } from './storageService'

/**
 * Project requests (spec 25). Version one persists to localStorage; the shape
 * and the function signatures already match the eventual REST endpoints, so
 * swapping in `httpClient` later means editing this file only.
 *
 *   POST   /api/requests        -> createRequest
 *   GET    /api/requests        -> getRequests
 *   GET    /api/requests/:id    -> getRequestById
 *   PATCH  /api/requests/:id    -> updateRequestStatus
 */

const readAll = (): ProjectRequest[] => {
  const result = storageService.read<ProjectRequest[]>(StorageKeys.requests, [])
  return result.ok ? result.data : []
}

const persist = (requests: ProjectRequest[]): ApiResult<ProjectRequest[]> =>
  storageService.write(StorageKeys.requests, requests)

export const requestService = {
  async createRequest(draft: ProjectRequestDraft): Promise<ApiResult<ProjectRequest>> {
    if (env.useRemoteApi) {
      return fail('network', 'Remote API is configured but not implemented yet.')
    }

    const now = new Date().toISOString()
    const request: ProjectRequest = {
      ...draft,
      id: createId('req'),
      status: 'new',
      createdAt: now,
      updatedAt: now,
    }

    const saved = persist([request, ...readAll()])
    if (!saved.ok) return saved

    return ok(request)
  },

  async getRequests(): Promise<ApiResult<ProjectRequest[]>> {
    return ok(readAll())
  },

  async getRequestById(id: string): Promise<ApiResult<ProjectRequest>> {
    const match = readAll().find((request) => request.id === id)
    return match ? ok(match) : fail('not_found', 'That request no longer exists.')
  },

  async updateRequestStatus(id: string, status: RequestStatus): Promise<ApiResult<ProjectRequest>> {
    const requests = readAll()
    const index = requests.findIndex((request) => request.id === id)
    const existing = requests[index]

    if (index === -1 || !existing) {
      return fail('not_found', 'That request no longer exists.')
    }

    const updated: ProjectRequest = {
      ...existing,
      status,
      updatedAt: new Date().toISOString(),
    }

    requests[index] = updated

    const saved = persist(requests)
    if (!saved.ok) return saved

    return ok(updated)
  },

  async deleteRequest(id: string): Promise<ApiResult<string>> {
    const requests = readAll()
    const remaining = requests.filter((request) => request.id !== id)

    if (remaining.length === requests.length) {
      return fail('not_found', 'That request no longer exists.')
    }

    const saved = persist(remaining)
    if (!saved.ok) return saved

    return ok(id)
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
