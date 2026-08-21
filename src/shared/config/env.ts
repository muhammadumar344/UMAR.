/**
 * Typed access to build-time env (spec 53). Secrets never live in the client —
 * only public endpoints belong here.
 */
interface AppEnv {
  apiBaseUrl: string
  useRemoteApi: boolean
  isProduction: boolean
}

const rawBaseUrl = import.meta.env['VITE_API_BASE_URL']

export const env: AppEnv = {
  apiBaseUrl: typeof rawBaseUrl === 'string' ? rawBaseUrl : '',
  // While no API URL is configured, services fall back to localStorage.
  useRemoteApi: typeof rawBaseUrl === 'string' && rawBaseUrl.length > 0,
  isProduction: import.meta.env.PROD,
}
