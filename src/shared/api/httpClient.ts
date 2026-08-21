import axios, { type AxiosInstance } from 'axios'
import { env } from '@shared/config'

/**
 * Pre-configured axios instance for the future Node/Express API (spec 54).
 * Unused while `env.useRemoteApi` is false — services fall back to localStorage.
 * Auth headers and error normalisation get added here alongside the backend.
 */
export const httpClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})
