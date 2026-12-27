/**
 * Typed access to build-time env (spec 53). Secrets never live in the client —
 * only public endpoints belong here.
 */
interface AppEnv {
  /** Where the serverless API lives. Same-origin on Netlify. */
  apiBaseUrl: string
  isProduction: boolean
}

const rawBaseUrl = import.meta.env['VITE_API_BASE_URL']
const explicitBase = typeof rawBaseUrl === 'string' ? rawBaseUrl.replace(/\/$/, '') : ''

/**
 * The API is served from the same origin by Netlify Functions, so nothing needs
 * configuring — in production and under `netlify dev` alike. Plain `vite dev`
 * has no functions; `VITE_API_BASE_URL` points it at a deployed API if needed.
 */
export const env: AppEnv = {
  apiBaseUrl: explicitBase,
  isProduction: import.meta.env.PROD,
}

/** Builds a full API URL, honouring an explicit base when one is set. */
export const apiUrl = (path: string): string => `${env.apiBaseUrl}${path}`
