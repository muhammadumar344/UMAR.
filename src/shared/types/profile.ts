/**
 * Content note: user-visible text lives in `src/shared/i18n/locales/*`, keyed by
 * the ids below. These types describe STRUCTURE (what exists, in what order,
 * with what values) — translations describe WORDING.
 */

/** A timeline entry. Title and description come from `about.timeline.<year>`. */
export interface TimelineEntry {
  year: string
}

/** A headline number in the trust bar (spec 13). Label comes from `trust.<key>`. */
export interface TrustStat {
  /** i18n key under `trust`, e.g. 'yearsCoding'. */
  key: string
  /** Numeric part, used by the count-up animation. `null` for non-numeric stats. */
  value: number | null
  /** Rendered after the number, e.g. "+" or "%". */
  suffix?: string
  /** i18n key under `trust` used instead of a number, e.g. 'worldwide'. */
  textKey?: string
}

export type AvailabilityState = 'available' | 'limited' | 'unavailable'

export interface Profile {
  name: string
  shortName: string
  initials: string
  location: string
  email: string
  timezone: string
  /** Label is resolved from `hero.<state>`. */
  availability: AvailabilityState
  /** Path to the downloadable CV, relative to /public. Empty string hides the button. */
  resumeUrl: string
  timeline: TimelineEntry[]
  stats: TrustStat[]
}
