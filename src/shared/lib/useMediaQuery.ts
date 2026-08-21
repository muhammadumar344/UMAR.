import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Reactive `matchMedia`. Listener is torn down with the component so nothing
 * keeps firing after unmount.
 */
export const useMediaQuery = (query: string): Ref<boolean> => {
  const matches = ref(false)
  let mediaQuery: MediaQueryList | null = null

  const update = (event: MediaQueryListEvent | MediaQueryList): void => {
    matches.value = event.matches
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) return

    mediaQuery = window.matchMedia(query)
    update(mediaQuery)
    mediaQuery.addEventListener('change', update)
  })

  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener('change', update)
    mediaQuery = null
  })

  return matches
}

/** Breakpoints mirror the responsive tiers in spec 34. */
export const useIsMobile = (): Ref<boolean> => useMediaQuery('(width < 768px)')
export const useIsTablet = (): Ref<boolean> => useMediaQuery('(768px <= width < 1440px)')
export const useIsDesktop = (): Ref<boolean> => useMediaQuery('(width >= 1440px)')

/** True on touch-first devices — used to disable the custom cursor (spec 7). */
export const useIsTouchDevice = (): Ref<boolean> =>
  useMediaQuery('(hover: none), (pointer: coarse)')
