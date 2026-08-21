import { profile } from '@data/profile'

/** SEO + document-level constants (spec 37). */
export const site = {
  name: `${profile.shortName} — Freelance Full-Stack Developer`,
  shortName: `${profile.shortName}.`,
  description:
    'Freelance developer building modern websites, web applications, AI-powered products and interactive digital experiences.',
  // TODO(umar): set to the real domain — canonical + og:url are built from this.
  url: 'https://example.com',
  locale: 'en',
  // TODO(umar): replace with a 1200x630 PNG before launch — some platforms
  // (Slack, Twitter, Discord) will not render an SVG link preview.
  ogImage: '/og-image.svg',
  themeColor: '#050505',
} as const

export const currentYear = new Date().getFullYear()
