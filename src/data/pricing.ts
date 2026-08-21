import type { PricingTier } from '@shared/types'

/**
 * Package structure and prices. Names, taglines and feature lists live in
 * `pricing.tiers.<id>` in the i18n message files.
 * `priceUsd: null` renders the locale's "Let's discuss" wording.
 */
export const pricingTiers: PricingTier[] = [
  { id: 'starter', priceUsd: 100, highlighted: false },
  { id: 'professional', priceUsd: 250, highlighted: true },
  { id: 'custom', priceUsd: null, highlighted: false },
]
