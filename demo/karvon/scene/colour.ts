export type Rgb = [number, number, number]

export const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255) as Rgb
}

export const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

export const css = (c: Rgb): string => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`

export const linear = (c: Rgb): Rgb => c.map((v) => v ** 2.2) as Rgb

/** The light that the shaders will show as exactly this colour (undoes their soft highlights). */
export const lightFor = (c: Rgb): Rgb =>
  linear(c).map((v) => {
    const y = Math.min(v, 0.985)
    return y < 0.65 ? y : 0.65 - 0.35 * Math.log((1 - y) / 0.35)
  }) as Rgb
