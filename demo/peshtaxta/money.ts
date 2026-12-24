/** 1246000 → "1 246 000" with spaces that do not break the line. */
export const sum = (n: number): string => {
  const digits = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '\u00a0')

  return n < -0.5 ? `−${digits}` : digits
}

export const som = (n: number): string => `${sum(n)}\u00a0so‘m`

/** Rounded for things that are only a forecast: 214 380 → 214 000. */
export const about = (n: number): number => {
  const step = Math.abs(n) >= 100000 ? 1000 : 100

  return Math.round(n / step) * step
}
