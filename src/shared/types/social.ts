import type { LucideIcon } from './icon'

export interface SocialLink {
  id: string
  label: string
  /** Display handle, e.g. "@umar". */
  handle: string
  url: string
  icon: LucideIcon
}
