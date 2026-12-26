import type { ApiErrorCode, ApiResult } from '@shared/types'
import { fail, ok } from '@shared/types'
import { apiUrl } from '@shared/config'
import { adminHeaders } from './requestService'

/**
 * Talks to the functions behind the videos, certificates and messages
 * (content.mts, media.mts and messages.mts in netlify/functions). Plain
 * `vite dev` serves no functions, there the site shows only what comes with it.
 */

interface CallOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  admin?: boolean
}

interface Envelope<T> {
  ok: boolean
  data?: T
  error?: { code: string; message: string }
}

const CODES: ApiErrorCode[] = ['not_found', 'validation', 'unauthorized']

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

export const callContentApi = async <T>(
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
