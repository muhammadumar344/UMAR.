/** "2026-08-21T10:00:00.000Z" -> "21 Aug 2026" */
export const formatDate = (iso: string, locale = 'en-GB'): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Clamps a number into a range. Used by scroll/pointer maths. */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max)

/** Frame-rate independent interpolation helper for pointer parallax. */
export const lerp = (start: number, end: number, amount: number): number =>
  start + (end - start) * amount
