export const sizes = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45]

/** EU size for a foot length in centimetres, with 1.5 cm of room at the toe. */
export const sizeFor = (centimetres: number): number | null => {
  const size = Math.round((centimetres + 1.5) * 1.5)
  return sizes.includes(size) ? size : null
}

/** Accepts "26,5" as well as "26.5". */
export const parseLength = (raw: string): number | null => {
  const value = Number(raw.trim().replace(',', '.'))
  return raw.trim() !== '' && Number.isFinite(value) ? value : null
}
