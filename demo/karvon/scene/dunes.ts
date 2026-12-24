/** One square tile of dunes that repeats without seams. */
export const TILE = 480
const SIZE = 512

const wave = (x: number): number => Math.sin(x * Math.PI * 2)

/** Long gentle side, sharp ridge, short steep side. */
const ridge = (x: number, crest: number, soft: number): number => {
  const t = x - Math.floor(x)
  return t < crest ? (t / crest) ** soft : ((1 - t) / (1 - crest)) ** 1.25
}

/** Height between 0 and 1; u and v run from 0 to 1 across the tile. */
export const duneAt = (u: number, v: number): number => {
  const bend =
    0.055 * wave(v * 2 + 0.1) +
    0.035 * wave(u + v * 3 + 0.37) +
    0.018 * wave(u * 3 - v * 5 + 0.7) +
    0.009 * wave(u * 7 + v * 6 + 0.2)
  const big = ridge(4 * (u + bend) + v, 0.8, 1.5)
  const strength = 0.62 + 0.38 * wave(v * 3 + u + 0.2 + 0.1 * wave(u * 2))
  const side =
    0.04 * wave(u * 3 + 0.4) + 0.022 * wave(v * 5 + u * 2) + 0.012 * wave(u * 9 - v * 4 + 0.6)
  const small = ridge(9 * (v + side) + 5 * u, 0.74, 1.35) * (0.5 + 0.5 * wave(u * 2 - v * 3 + 0.65))
  return 0.72 * big * strength + 0.2 * small + 0.04 * (1 + wave(u * 2 + v) * wave(v * 2 - u))
}

export interface Dunes {
  /** Height, slope along x, slope along z and ridge strength, one byte each. */
  data: Uint8Array<ArrayBuffer>
  size: number
  heightAt: (x: number, z: number) => number
}

export const SLOPE = 16

export const makeDunes = (): Dunes => {
  const heights = new Float32Array(SIZE * SIZE)
  for (let j = 0; j < SIZE; j++)
    for (let i = 0; i < SIZE; i++) heights[j * SIZE + i] = duneAt(i / SIZE, j / SIZE)
  const at = (i: number, j: number): number =>
    heights[((j + SIZE) % SIZE) * SIZE + ((i + SIZE) % SIZE)] ?? 0

  const data = new Uint8Array(SIZE * SIZE * 4)
  const byte = (value: number): number => Math.max(0, Math.min(255, Math.round(value * 255)))
  for (let j = 0; j < SIZE; j++)
    for (let i = 0; i < SIZE; i++) {
      const o = (j * SIZE + i) * 4
      // slope per tile width, so that the shader can scale it with the height of the dunes
      const dx = ((at(i + 1, j) - at(i - 1, j)) * SIZE) / 2
      const dz = ((at(i, j + 1) - at(i, j - 1)) * SIZE) / 2
      const bump = at(i, j) * 4 - at(i - 2, j) - at(i + 2, j) - at(i, j - 2) - at(i, j + 2)
      data[o] = byte(at(i, j))
      data[o + 1] = byte(dx / SLOPE / 2 + 0.5)
      data[o + 2] = byte(dz / SLOPE / 2 + 0.5)
      data[o + 3] = byte(0.5 + bump * 6)
    }

  const heightAt = (x: number, z: number): number => {
    const u = (x / TILE) * SIZE
    const v = (z / TILE) * SIZE
    const i = Math.floor(u)
    const j = Math.floor(v)
    const f = u - i
    const g = v - j
    const wrap = (n: number): number => ((n % SIZE) + SIZE) % SIZE
    const p = (a: number, b: number): number => at(wrap(i + a), wrap(j + b))
    return (p(0, 0) * (1 - f) + p(1, 0) * f) * (1 - g) + (p(0, 1) * (1 - f) + p(1, 1) * f) * g
  }
  return { data, size: SIZE, heightAt }
}
