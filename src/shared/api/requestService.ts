import type { ApiResult, ProjectRequest, ProjectRequestDraft, RequestStatus } from '@shared/types'
import { fail, ok } from '@shared/types'
import { StorageKeys, apiUrl, env } from '@shared/config'
import { createId } from '@shared/lib/id'
import { storageService } from './storageService'

/**
 * Project requests (spec 25).
 *
 * Deployed, this talks to the Netlify Function at /api/requests, which stores
 * orders in Netlify Blobs and pings Telegram. Running `vite dev` locally there
 * are no functions, so it falls back to localStorage — the form stays testable
 * without the whole stack running.
 *
 * The admin password is never stored here. It is held in memory for the session
 * and sent per request; the comparison happens server-side.
 */

let adminPassword = ''

/**
 * Set once the API answers 404, which means this origin serves no functions —
 * i.e. plain `vite dev`. Everything then falls back to localStorage so the form
 * stays testable without the whole stack running.
 */
let apiMissing = false

const useApi = (): boolean => env.useRemoteApi && !apiMissing

export const setAdminPassword = (value: string): void => {
  adminPassword = value
}

export const hasAdminPassword = (): boolean => adminPassword.length > 0

/** True when this origin has no serverless API (plain `vite dev`). */
export const isApiMissing = (): boolean => apiMissing

export const adminHeaders = (): Record<string, string> => ({
  'content-type': 'application/json',
  'x-admin-password': adminPassword,
})

interface ApiEnvelope<T> {
  ok: boolean
  data?: T
  error?: { code: string; message: string }
}

/** Unwraps the function's envelope into the ApiResult the app uses. */
const request = async <T>(path: string, init: RequestInit): Promise<ApiResult<T>> => {
  try {
    const response = await fetch(apiUrl(path), init)

    // No function at this origin: remember it and let the caller fall back.
    if (response.status === 404) {
      apiMissing = true
      return fail('not_found', 'No API at this origin.')
    }

    const body = (await response.json()) as ApiEnvelope<T>

    if (!response.ok || !body.ok || body.data === undefined) {
      const code = response.status === 401 ? 'validation' : 'network'
      return fail(code, body.error?.message ?? 'The server rejected that request.')
    }

    return ok(body.data)
  } catch {
    return fail('network', 'Could not reach the server. Check your connection.')
  }
}

// --- local fallback ---------------------------------------------------------

const readLocal = (): ProjectRequest[] => {
  const result = storageService.read<ProjectRequest[]>(StorageKeys.requests, [])
  return result.ok ? result.data : []
}

export const requestService = {
  async createRequest(draft: ProjectRequestDraft): Promise<ApiResult<ProjectRequest>> {
    if (useApi()) {
      const result = await request<ProjectRequest>('/api/requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
      })

      if (result.ok || !apiMissing) return result
      // else: fell through to the local path below
    }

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
    if (useApi()) {
      const result = await request<ProjectRequest[]>('/api/requests', {
        method: 'GET',
        headers: adminHeaders(),
      })

      if (result.ok || !apiMissing) return result
    }

    return ok(readLocal())
  },

  async getRequestById(id: string): Promise<ApiResult<ProjectRequest>> {
    const all = await this.getRequests()
    if (!all.ok) return all

    const match = all.data.find((entry) => entry.id === id)
    return match ? ok(match) : fail('not_found', 'That request no longer exists.')
  },

  async updateRequestStatus(id: string, status: RequestStatus): Promise<ApiResult<ProjectRequest>> {
    if (useApi()) {
      const result = await request<ProjectRequest>('/api/requests', {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ id, status }),
      })

      if (result.ok || !apiMissing) return result
    }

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
