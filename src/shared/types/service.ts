import type { LucideIcon } from './icon'

/** Title, description and deliverables come from `services.items.<id>`. */
export interface Service {
  id: string
  /** Lucide icon component name, resolved at render time. */
  icon: LucideIcon
  /** Starting price in USD. Formatted with the locale's "from" wording. */
  startingPriceUsd: number
}

/** Name, tagline and features come from `pricing.tiers.<id>`. */
export interface PricingTier {
  id: string
  /** `null` renders the locale's "Let's discuss" wording instead of a number. */
  priceUsd: number | null
  highlighted: boolean
}
