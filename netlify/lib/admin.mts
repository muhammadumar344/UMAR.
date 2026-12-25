import { fail, isAuthorised } from '../functions/_shared.mts'

/** The refusal to send back, or null when the request comes from the admin. */
export const refuseStranger = (request: Request): Response | null =>
  isAuthorised(request) ? null : fail(401, 'unauthorized', 'Incorrect password.')

/** The body as an object, or null when it is not one. */
export const readBody = async (request: Request): Promise<Record<string, unknown> | null> => {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
