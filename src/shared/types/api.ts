/**
 * Transport-shaped result used by every service (spec 41). Components read this
 * instead of talking to localStorage or axios directly, so swapping in the
 * Node/Express backend later touches only the service layer.
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

export interface ApiError {
  code: ApiErrorCode
  message: string
}

export type ApiErrorCode =
  | 'not_found'
  | 'validation'
  | 'storage'
  | 'network'
  | 'unauthorized'
  /** The server lacks a setting, so far only ADMIN_PASSWORD. */
  | 'not_configured'
  | 'unknown'

export const ok = <T>(data: T): ApiResult<T> => ({ ok: true, data })

export const fail = (code: ApiErrorCode, message: string): ApiResult<never> => ({
  ok: false,
  error: { code, message },
})
