import { watch } from 'vue'
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import { site } from '@shared/config'
import { applyHead } from '@shared/lib/head'
import { i18n } from '@shared/i18n'
import { useAuthStore } from '@features/auth/model/auth.store'
import { routes } from './routes'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth', top: 96 }
    // Opening or closing a video changes only the query: the page stays where it is.
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

/** Protects /admin (spec 43). Real verification moves server-side with the API. */
router.beforeEach((to) => {
  if (to.meta.requiresAuth === true) {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) return { name: 'home' }
  }

  return true
})

/**
 * Per-route document metadata (spec 37), resolved through i18n so the title and
 * description follow the active language.
 *
 * Case-study pages set their own head from project content, so they are skipped
 * here to avoid overwriting it.
 */
const applyRouteHead = (route: RouteLocationNormalized): void => {
  if (route.name === 'project') return

  const { t } = i18n.global
  const brand = site.shortName.replace('.', '')
  const titleKey = route.meta.titleKey
  const descriptionKey = route.meta.descriptionKey

  applyHead({
    title: titleKey ? `${brand} — ${t(titleKey)}` : site.name,
    description: descriptionKey ? t(descriptionKey) : site.description,
    path: route.path,
  })
}

router.afterEach(applyRouteHead)

/** Navigation failures (a chunk that will not load, a guard that threw). */
router.onError((error) => {
  console.error('[router error]', error)
})

// Re-apply on language change so an open page updates its title immediately.
watch(i18n.global.locale, () => applyRouteHead(router.currentRoute.value))
