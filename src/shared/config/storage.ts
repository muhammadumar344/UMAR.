/** Namespaced localStorage keys. Bump the version to invalidate old shapes. */
export const STORAGE_VERSION = 'v1'

const prefix = `umar-portfolio:${STORAGE_VERSION}`

export const StorageKeys = {
  requests: `${prefix}:project-requests`,
  messages: `${prefix}:contact-messages`,
  settings: `${prefix}:settings`,
  auth: `${prefix}:auth`,
  requestDraft: `${prefix}:request-draft`,
  content: `${prefix}:content`,
} as const

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys]
