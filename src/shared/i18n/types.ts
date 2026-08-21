import type { en } from './locales/en'

/** Uzbek is the default (spec: Umar's primary audience). */
export const LOCALES = ['uz', 'ru', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'uz'

export interface LocaleMeta {
  code: Locale
  /** Name written in its own language. */
  label: string
  /** Two-letter switcher label. */
  short: string
  /** BCP-47 tag for <html lang> and Intl formatting. */
  tag: string
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  uz: { code: 'uz', label: "O'zbekcha", short: 'UZ', tag: 'uz-UZ' },
  ru: { code: 'ru', label: 'Русский', short: 'RU', tag: 'ru-RU' },
  en: { code: 'en', label: 'English', short: 'EN', tag: 'en-GB' },
}

/**
 * The English file is the source of truth for the message shape. Every other
 * locale is typed against it, so a missing or misspelled key is a build error
 * rather than a blank string in production.
 */
export type MessageSchema = typeof en

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
