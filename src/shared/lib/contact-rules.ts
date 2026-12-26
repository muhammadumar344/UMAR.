import type { ContactDraft } from '../types/request.ts'
import { line, text } from './clean-text.ts'

/**
 * The rules for the contact form. The form checks itself with them before
 * sending, and the server applies them again to what arrives.
 */

export const MESSAGE_LIMIT = 800

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const cleanDraft = (
  payload: Partial<Record<keyof ContactDraft, unknown>>,
): ContactDraft => ({
  name: line(payload.name, 120),
  email: line(payload.email, 254),
  message: text(payload.message, MESSAGE_LIMIT),
})

/** The fields that still need attention. None means the message can go. */
export const wrongFields = ({ name, email, message }: ContactDraft): (keyof ContactDraft)[] => {
  const wrong: (keyof ContactDraft)[] = []
  if (name.length < 2) wrong.push('name')
  if (!EMAIL.test(email)) wrong.push('email')
  if (message.length < 10) wrong.push('message')
  return wrong
}
