import { profile } from '@data/profile'

/** SEO + document-level constants (spec 37). */
export const site = {
  name: `${profile.shortName} — Freelance Full-Stack Developer`,
  shortName: `${profile.shortName}.`,
  description:
    'Freelance developer building modern websites, web applications, AI-powered products and interactive digital experiences.',
  // The address the site is opened from: canonical + og:url are right on any domain.
  url: window.location.origin,
  locale: 'en',
  // 1200x630. The build writes its full address into index.html (see vite.config.ts).
  ogImage: '/og-image.jpg',
  themeColor: '#050505',
} as const

export const currentYear = new Date().getFullYear()
