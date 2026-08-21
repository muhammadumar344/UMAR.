import type { BudgetRange, DeadlineRange, ProjectType } from '@shared/types'

/**
 * Option VALUES for the multi-step request form (spec 23). Labels and
 * descriptions are resolved per locale from `request.*` in the message files.
 */
export const projectTypeValues: ProjectType[] = [
  'website',
  'landing-page',
  'web-app',
  'backend',
  'ai-integration',
  '3d-website',
  'other',
]

export const budgetValues: BudgetRange[] = [
  'under-100',
  '100-250',
  '250-500',
  '500-1000',
  '1000-plus',
]

export const deadlineValues: DeadlineRange[] = [
  'asap',
  '1-week',
  '2-4-weeks',
  '1-2-months',
  'flexible',
]
