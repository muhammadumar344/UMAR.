import type { ApiResult } from '@shared/types'
import { fail, ok } from '@shared/types'

/**
 * The only module in the app that touches localStorage (spec 41).
 * Every call is guarded: private browsing, disabled storage and corrupted JSON
 * all degrade to a typed error instead of throwing (spec 52).
 */
const isStorageAvailable = (): boolean => {
  try {
    const probe = '__storage_probe__'
    window.localStorage.setItem(probe, probe)
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

let available: boolean | null = null

const canUseStorage = (): boolean => {
  if (available === null) {
    available = typeof window !== 'undefined' && isStorageAvailable()
  }
  return available
}

export const storageService = {
  read<T>(key: string, fallback: T): ApiResult<T> {
    if (!canUseStorage()) return ok(fallback)

    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) return ok(fallback)
      return ok(JSON.parse(raw) as T)
    } catch {
      return fail('storage', 'Stored data could not be read and was ignored.')
    }
  },

  write<T>(key: string, value: T): ApiResult<T> {
    if (!canUseStorage()) {
      return fail('storage', 'Local storage is unavailable in this browser.')
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(value))
      return ok(value)
    } catch {
      return fail('storage', 'Local storage is full or blocked.')
    }
  },

  remove(key: string): void {
    if (!canUseStorage()) return
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* nothing useful to do — the value simply stays */
    }
  },
}
