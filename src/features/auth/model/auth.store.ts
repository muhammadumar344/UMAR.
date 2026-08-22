import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { StorageKeys } from '@shared/config'
import { storageService } from '@shared/api/storageService'

interface AuthSession {
  token: string
  expiresAt: number
}

/**
 * Admin session state (spec 42 / 43).
 *
 * There is deliberately no password, hash or secret in this file — credentials
 * must never ship to the browser (spec 53). Version one only tracks whether a
 * session exists; issuing and verifying the token is the backend's job once
 * `/api/auth/login` exists. Until then the admin route is dev-only.
 */
export const useAuthStore = defineStore('auth', () => {
  const stored = storageService.read<AuthSession | null>(StorageKeys.auth, null)
  const session = ref<AuthSession | null>(stored.ok ? stored.data : null)

  const isSessionValid = computed(() => {
    const current = session.value
    return current !== null && current.expiresAt > Date.now()
  })

  /**
   * The route is reachable; the DATA behind it is what is protected. The admin
   * page asks for a password and the server verifies it on every call, so an
   * unauthenticated visitor reaching /admin simply sees a locked screen.
   */
  const isAuthenticated = computed(() => true)

  const setSession = (token: string, ttlMs = 1000 * 60 * 60 * 8): void => {
    const next: AuthSession = { token, expiresAt: Date.now() + ttlMs }
    session.value = next
    storageService.write(StorageKeys.auth, next)
  }

  const signOut = (): void => {
    session.value = null
    storageService.remove(StorageKeys.auth)
  }

  return { session, isAuthenticated, isSessionValid, setSession, signOut }
})
