import { createI18n } from 'vue-i18n'
import { StorageKeys } from '@shared/config/storage'
import { DEFAULT_LOCALE, isLocale, localeMeta, type Locale, type MessageSchema } from './types'
import { en } from './locales/en'
import { uz } from './locales/uz'
import { ru } from './locales/ru'

const STORAGE_KEY = `${StorageKeys.settings}:locale`

/**
 * Resolves the starting locale.
 *
 * Uzbek is the default and is NOT overridden by the browser's language: a first
 * visit always lands in Uzbek. Only an explicit choice the visitor made before
 * (persisted in localStorage) changes that.
 */
const detectLocale = (): Locale => {
  if (typeof window === 'undefined') return DEFAULT_LOCALE

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    /* storage blocked — fall back to the default */
  }

  return DEFAULT_LOCALE
}

export const i18n = createI18n<[MessageSchema], Locale, false>({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: { uz, ru, en },
  // Content strings legitimately contain '@' and '|'; disable the special
  // syntax so they are never misparsed as linked messages or plurals.
  warnHtmlMessage: false,
  missingWarn: import.meta.env.DEV,
  fallbackWarn: import.meta.env.DEV,
})

/** Keeps <html lang> in sync so screen readers and browsers use the right voice. */
const applyDocumentLanguage = (locale: Locale): void => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = localeMeta[locale].tag
}

export const setLocale = (locale: Locale): void => {
  i18n.global.locale.value = locale
  applyDocumentLanguage(locale)

  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* preference simply won't persist */
  }
}

export const getLocale = (): Locale => i18n.global.locale.value

/** Called once at startup so the initial document language matches. */
export const initI18n = (): void => {
  applyDocumentLanguage(getLocale())
}

export { LOCALES, DEFAULT_LOCALE, localeMeta, isLocale } from './types'
export type { Locale, LocaleMeta, MessageSchema } from './types'
