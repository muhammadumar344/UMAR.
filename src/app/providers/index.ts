import type { App } from 'vue'
import { createPinia } from 'pinia'
import { router } from '@app/router'
import { i18n, initI18n } from '@shared/i18n'
import { useSettingsStore } from '@shared/model/settings.store'
import { supportsWebGL, isLowPowerDevice } from '@shared/lib/webgl'

/**
 * Single install point for app-wide plugins (spec 45). Keeps `main.ts` to three
 * lines and gives tests one place to bootstrap.
 */
export const installProviders = (app: App): void => {
  const pinia = createPinia()

  /**
   * Last-resort handler so a render error surfaces instead of silently
   * blanking the page (spec 52). Vue swallows component errors otherwise.
   */
  app.config.errorHandler = (error, _instance, info) => {
    console.error('[app error]', info, error)
  }

  app.use(pinia)
  app.use(i18n)
  app.use(router)

  initI18n()

  syncEnvironmentPreferences()
}

/**
 * Seeds the settings store from the environment: OS motion preference and
 * device 3D capability (spec 35 / 36).
 */
const syncEnvironmentPreferences = (): void => {
  const settings = useSettingsStore()

  settings.setDeviceSupports3d(supportsWebGL() && !isLowPowerDevice())

  if (typeof window === 'undefined' || !('matchMedia' in window)) return

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  settings.setSystemPrefersReducedMotion(motionQuery.matches)

  motionQuery.addEventListener('change', (event) => {
    settings.setSystemPrefersReducedMotion(event.matches)
  })
}
