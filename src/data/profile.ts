import type { Profile } from '@shared/types'

/**
 * Personal and contact details (spec 28).
 *
 * Only non-translatable facts live here. Every user-visible sentence — headline,
 * bio, timeline text, availability wording — is in the i18n message files under
 * `src/shared/i18n/locales/`.
 */
export const profile: Profile = {
  name: 'Muhammad Umar',
  shortName: 'Umar',
  initials: 'UM',
  email: 'Muhammadumar0002@icloud.com',
  location: 'Remote',
  timezone: 'UTC+5',

  availability: 'available',

  // Drop a PDF at /public/umar-cv.pdf to switch the download button on.
  resumeUrl: '',

  timeline: [
    { year: '2022' },
    { year: '2023' },
    { year: '2024' },
    { year: '2025' },
    { year: '2026' },
  ],

  stats: [
    { key: 'yearsCoding', value: 4, suffix: '+' },
    { key: 'projectsBuilt', value: 20, suffix: '+' },
    { key: 'commitment', value: 100, suffix: '%' },
    { key: 'available', value: null, textKey: 'worldwide' },
  ],
}
