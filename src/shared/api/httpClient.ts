import axios, { type AxiosInstance } from 'axios'
import { env } from '@shared/config'

/**
 * Pre-configured axios instance for the future Node/Express API (spec 54).
 * Unused so far: the services talk to the Netlify Functions through callApi.ts.
 * Auth headers and error normalisation get added here alongside the backend.
 */
export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})
