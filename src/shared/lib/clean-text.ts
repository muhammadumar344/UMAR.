/** Text that came from outside: trimmed, cut, and empty when it is not text at all. */

export const line = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

/** Longer text: line breaks stay. */
export const text = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.replace(/\r/g, '').trim().slice(0, max) : ''
