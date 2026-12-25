import type { RouteRecordRaw } from 'vue-router'

/**
 * Every page is a dynamic import, so a visitor landing on the home page never
 * downloads the case-study or admin code (spec 38).
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@pages/home/HomePage.vue'),
    meta: { descriptionKey: 'hero.subtext' },
  },
  {
    path: '/work',
    name: 'work',
    component: () => import('@pages/work/WorkPage.vue'),
    meta: { titleKey: 'nav.work', descriptionKey: 'work.pageSubtitle' },
  },
  {
    path: '/work/:slug',
    name: 'project',
    component: () => import('@pages/project/ProjectPage.vue'),
    props: true,
    meta: { titleKey: 'nav.work', descriptionKey: 'work.pageSubtitle' },
  },
  {
    path: '/videos',
    name: 'videos',
    component: () => import('@pages/videos/VideosPage.vue'),
    meta: { titleKey: 'videos.eyebrow', descriptionKey: 'videos.subtitle' },
  },
  {
    path: '/services',
    name: 'services',
    component: () => import('@pages/services/ServicesPage.vue'),
    meta: { titleKey: 'nav.services', descriptionKey: 'services.pageSubtitle' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@pages/about/AboutPage.vue'),
    meta: { titleKey: 'nav.about', descriptionKey: 'hero.subtext' },
  },
  {
    path: '/resume',
    name: 'resume',
    component: () => import('@pages/resume/ResumePage.vue'),
    meta: { titleKey: 'nav.resume', descriptionKey: 'resume.description' },
  },
  {
    path: '/contact',
    name: 'contact',
    component: () => import('@pages/contact/ContactPage.vue'),
    meta: { titleKey: 'nav.contact', descriptionKey: 'contact.pageSubtitle' },
  },
  {
    path: '/start-project',
    name: 'start-project',
    component: () => import('@pages/start-project/StartProjectPage.vue'),
    meta: {
      titleKey: 'nav.startProject',
      descriptionKey: 'request.steps.contact.subtitle',
      layout: 'blank',
    },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('@pages/admin/AdminPage.vue'),
    meta: { titleKey: 'admin.title', descriptionKey: 'admin.title', requiresAuth: true },
  },
  // Dev-only component gallery. Stripped from production builds entirely.
  ...(import.meta.env.DEV
    ? [
        {
          path: '/design-system',
          name: 'design-system',
          component: () => import('@pages/design-system/DesignSystemPage.vue'),
          meta: { titleKey: 'nav.home' },
        } satisfies RouteRecordRaw,
      ]
    : []),
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@pages/not-found/NotFoundPage.vue'),
    meta: { titleKey: 'notFound.title', descriptionKey: 'notFound.subtitle' },
  },
]
