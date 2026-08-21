import type { Service } from '@shared/types'

/**
 * Which services exist, their icon and starting price.
 * Titles, descriptions and deliverables live in `services.items.<id>` in the
 * i18n message files.
 */
export const services: Service[] = [
  { id: 'website-development', icon: 'globe', startingPriceUsd: 100 },
  { id: 'landing-pages', icon: 'rocket', startingPriceUsd: 100 },
  { id: 'web-applications', icon: 'layout-dashboard', startingPriceUsd: 250 },
  { id: 'backend-apis', icon: 'server', startingPriceUsd: 250 },
  { id: 'ai-integration', icon: 'sparkles', startingPriceUsd: 250 },
  { id: '3d-interactive', icon: 'box', startingPriceUsd: 400 },
]
