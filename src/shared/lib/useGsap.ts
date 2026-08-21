import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap, registerGsap, ScrollTrigger } from './gsap'

/**
 * A setup may return a cleanup function. GSAP calls it during `revert()`,
 * which is how ticker callbacks and manual ScrollTriggers get torn down.
 */
type GsapSetup = (context: {
  /** Scoped selector — only matches inside the component root. */
  self: gsap.Context
  gsap: typeof gsap
  ScrollTrigger: typeof ScrollTrigger
}) => void | (() => void)

/**
 * Runs GSAP work inside a context scoped to `scope`, and reverts it on unmount.
 *
 * `ctx.revert()` kills every tween, ScrollTrigger and inline style the setup
 * created — which is why animations here never leak between route changes.
 *
 * The whole setup is wrapped in `matchMedia('(prefers-reduced-motion: no-preference)')`,
 * so a visitor who asks for reduced motion simply never gets the animation and
 * sees the final, un-transformed layout instead (spec 36).
 */
export const useGsap = (scope: Ref<HTMLElement | null>, setup: GsapSetup): void => {
  let media: gsap.MatchMedia | null = null

  onMounted(() => {
    registerGsap()

    const element = scope.value
    if (!element) return

    // The scope is what gives `self.selector()` its root; without it the
    // selector is undefined and nothing inside the component can be targeted.
    media = gsap.matchMedia(element)

    media.add('(prefers-reduced-motion: no-preference)', (context) =>
      setup({ self: context, gsap, ScrollTrigger }),
    )
  })

  onBeforeUnmount(() => {
    media?.revert()
    media = null
  })
}

/**
 * Re-measures every ScrollTrigger once the page has actually settled.
 *
 * This matters more than it looks. ScrollTrigger records start/end positions
 * when a trigger is created; if the layout then grows — webfonts swapping in,
 * images arriving, the loading overlay unmounting — those positions are stale
 * and the triggers may never fire. The visible symptom is brutal: every
 * `ScrollReveal` stays at its opacity-0 start state and the page looks blank.
 *
 * Refreshing after fonts and after `window.load` covers both reflow points.
 */
export const scheduleScrollTriggerRefresh = (): void => {
  if (typeof window === 'undefined') return

  const refresh = (): void => ScrollTrigger.refresh()

  if ('fonts' in document) void document.fonts.ready.then(refresh)

  if (document.readyState === 'complete') {
    // Wait a frame so any final layout pass is included in the measurement.
    window.requestAnimationFrame(refresh)
  } else {
    window.addEventListener('load', () => window.requestAnimationFrame(refresh), { once: true })
  }
}
