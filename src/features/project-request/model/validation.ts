import type { ProjectRequestDraft } from '@shared/types'

export type StepErrors = Partial<Record<keyof ProjectRequestDraft, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Per-step validation (spec 24).
 *
 * Returns i18n KEYS, not sentences, so the same rules work in every language
 * and can be reused server-side later. The component resolves them with `t()`.
 */
export const validateStep = (step: number, draft: ProjectRequestDraft): StepErrors => {
  const errors: StepErrors = {}

  switch (step) {
    case 1:
      if (!draft.projectType) {
        errors.projectType = 'request.validation.projectType'
      }
      break

    case 2:
      if (!draft.budget) {
        errors.budget = 'request.validation.budget'
      }
      break

    case 3:
      if (!draft.deadline) {
        errors.deadline = 'request.validation.deadline'
      }
      break

    case 4:
      if (draft.description.trim().length < 20) {
        errors.description = 'request.validation.description'
      }
      if (draft.referenceUrl.trim() && !isProbablyUrl(draft.referenceUrl)) {
        errors.referenceUrl = 'request.validation.referenceUrl'
      }
      break

    case 5:
      if (draft.name.trim().length < 2) {
        errors.name = 'request.validation.name'
      }
      if (!EMAIL_PATTERN.test(draft.email.trim())) {
        errors.email = 'request.validation.email'
      }
      break

    default:
      break
  }

  return errors
}

const isProbablyUrl = (value: string): boolean => {
  const candidate = value.trim()

  try {
    // Accept bare domains like "stripe.com" as well as full URLs.
    const url = new URL(candidate.includes('://') ? candidate : `https://${candidate}`)
    return url.hostname.includes('.')
  } catch {
    return false
  }
}

export const hasErrors = (errors: StepErrors): boolean => Object.keys(errors).length > 0
