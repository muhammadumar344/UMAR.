export type Random = () => number

/** Small seeded generator: the same seed always gives the same sample shop. */
export const seeded = (seed: number): Random => {
  let s = seed | 0

  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A factor that is usually near 1: exp of a normal number with this spread. */
export const wobble = (random: Random, spread: number): number => {
  const normal = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())

  return Math.exp(spread * normal - (spread * spread) / 2)
}

/** Moments within one hour (0…1) when customers come, `rate` of them on average. */
export const moments = (random: Random, rate: number): number[] => {
  const found: number[] = []
  let t = 0

  if (rate <= 0) return found

  for (;;) {
    t -= Math.log(1 - random()) / rate
    if (t >= 1) return found
    found.push(t)
  }
}
