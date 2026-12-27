import type { ApiErrorCode, ApiResult } from '@shared/types'
import { fail, ok } from '@shared/types'
import { apiUrl } from '@shared/config'

/**
 * Talks to the functions in netlify/functions. Plain `vite dev` serves none of
 * them, so there every call ends with `network`.
 */

/** Never stored: held for this visit and sent with each call, the server compares it. */
let adminPassword = ''

export const setAdminPassword = (value: string): void => {
  adminPassword = value
}

export const hasAdminPassword = (): boolean => adminPassword !== ''

const adminHeaders = (): Record<string, string> => ({
  'content-type': 'application/json',
  'x-admin-password': adminPassword,
})

interface CallOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  admin?: boolean
}

interface Envelope<T> {
  ok: boolean
  data?: T
  error?: { code: string; message: string }
}

const CODES: ApiErrorCode[] = ['not_found', 'validation', 'unauthorized', 'not_configured']

const toCode = (code: string | undefined): ApiErrorCode =>
  CODES.find((known) => known === code) ?? 'unknown'

/** Reads an answer of our functions. `null` means it did not come from one of them. */
const readEnvelope = async <T>(response: Response): Promise<Envelope<T> | null> => {
  if (!response.headers.get('content-type')?.includes('application/json')) return null

  try {
    return (await response.json()) as Envelope<T>
  } catch {
    return null
  }
}

export const callApi = async <T>(
  path: string,
  { method = 'GET', body, admin = false }: CallOptions = {},
): Promise<ApiResult<T>> => {
  let response: Response

  try {
    response = await fetch(apiUrl(path), {
      method,
      ...(admin && { headers: adminHeaders() }),
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
  } catch {
    return fail('network', 'Could not reach the server.')
  }

  const envelope = await readEnvelope<T>(response)
  if (!envelope) return fail('network', 'The server gave no answer.')

  if (!envelope.ok || envelope.data === undefined) {
    return fail(toCode(envelope.error?.code), envelope.error?.message ?? '')
  }

  return ok(envelope.data)
}

/** Sends one piece of a file. `XMLHttpRequest`, because only it reports progress. */
export const sendPiece = (
  path: string,
  piece: Blob,
  onProgress: (sent: number) => void,
): Promise<ApiResult<true>> =>
  new Promise((resolve) => {
    const request = new XMLHttpRequest()
    request.open('PUT', apiUrl(path))

    const headers = { ...adminHeaders(), 'content-type': 'application/octet-stream' }
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value)

    request.upload.onprogress = (event) => onProgress(event.loaded)
    request.onerror = () => resolve(fail('network', 'Could not reach the server.'))
    request.onload = () => {
      if (request.status === 200) return resolve(ok(true))
      if (request.status === 401) return resolve(fail('unauthorized', ''))
      resolve(fail(request.status >= 500 ? 'network' : 'unknown', `${request.status}`))
    }
    request.send(piece)
  })
