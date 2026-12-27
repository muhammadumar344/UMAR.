import { fail, isAuthorised } from './shared.mts'

/** The refusal to send back, or null when the request comes from the admin. */
export const refuseStranger = (request: Request): Response | null => {
  // Without a password nobody gets in. The panel tells the two cases apart.
  if (!process.env['ADMIN_PASSWORD']) {
    return fail(503, 'not_configured', 'ADMIN_PASSWORD is not set.')
  }
  return isAuthorised(request) ? null : fail(401, 'unauthorized', 'Incorrect password.')
}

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
