let cached: boolean | null = null

/**
 * Feature-detects WebGL once. Drives the non-WebGL fallback so the site still
 * looks finished when 3D cannot run (spec 35 / 52).
 */
export const supportsWebGL = (): boolean => {
  if (cached !== null) return cached

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    cached = false
    return cached
  }

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    cached = context !== null
  } catch {
    cached = false
  }

  return cached
}

/**
 * Rough capability signal. Low-memory / low-core devices get a reduced scene
 * rather than a dropped-frame one (spec 35).
 */
export const isLowPowerDevice = (): boolean => {
  if (typeof navigator === 'undefined') return true

  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4

  return cores <= 4 || memory <= 4
}
