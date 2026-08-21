import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Single place where GSAP is configured (spec: creative scroll animations).
 *
 * Best practices applied here:
 *   - ScrollTrigger is registered exactly once, never per component
 *   - `gsap.matchMedia()` gates every animation on `prefers-reduced-motion`,
 *     so reverting is automatic rather than a pile of if-statements
 *   - components animate inside a `gsap.context()` scoped to their root and
 *     call `ctx.revert()` on unmount, which kills tweens AND their triggers
 *   - only transforms and opacity are animated, so nothing triggers layout
 */
let isRegistered = false

export const registerGsap = (): void => {
  if (isRegistered || typeof window === 'undefined') return

  gsap.registerPlugin(ScrollTrigger)

  // Let ScrollTrigger settle after fonts land, otherwise start/end positions
  // are measured against the fallback font metrics.
  gsap.config({ nullTargetWarn: false })

  isRegistered = true
}

/** Shared easing so GSAP motion matches the CSS token curves. */
export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
} as const

export { gsap, ScrollTrigger }
