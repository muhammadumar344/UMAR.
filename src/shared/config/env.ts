/**
 * Typed access to build-time env (spec 53). Secrets never live in the client —
 * only public endpoints belong here.
 */
interface AppEnv {
  /** Where the serverless API lives. Same-origin on Netlify. */
  apiBaseUrl: string
  /** False in local `vite dev`, where no functions run — services fall back to localStorage. */
  useRemoteApi: boolean
  isProduction: boolean
}

const rawBaseUrl = import.meta.env['VITE_API_BASE_URL']
const explicitBase = typeof rawBaseUrl === 'string' ? rawBaseUrl.replace(/\/$/, '') : ''

/**
 * The API is served from the same origin by Netlify Functions, so nothing needs
 * configuring — in production and under `netlify dev` alike.
 *
 * `useRemoteApi` is therefore true everywhere. Plain `vite dev` has no functions;
 * rather than guess from the build mode (which is identical under `netlify dev`),
 * the service detects the missing endpoint at runtime and falls back to
 * localStorage. `VITE_API_BASE_URL` still points a local build at a deployed API.
 */
export const env: AppEnv = {
  apiBaseUrl: explicitBase,
  useRemoteApi: true,
  isProduction: import.meta.env.PROD,
}

/** Builds a full API URL, honouring an explicit base when one is set. */
export const apiUrl = (path: string): string => `${env.apiBaseUrl}${path}`
