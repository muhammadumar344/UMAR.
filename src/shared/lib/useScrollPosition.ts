import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

interface ScrollPosition {
  y: Ref<number>
  /** True once the page has scrolled past `threshold`. Drives the navbar glass. */
  isScrolled: Ref<boolean>
  /** True while scrolling up — used to reveal a hidden navbar. */
  isScrollingUp: Ref<boolean>
}

/**
 * Scroll state on a passive, rAF-throttled listener so it never blocks the
 * main thread during scroll (spec 38).
 */
export const useScrollPosition = (threshold = 24): ScrollPosition => {
  const y = ref(0)
  const isScrolled = ref(false)
  const isScrollingUp = ref(false)

  let lastY = 0
  let ticking = false

  const read = (): void => {
    const current = window.scrollY

    isScrollingUp.value = current < lastY
    isScrolled.value = current > threshold
    y.value = current
    lastY = current
    ticking = false
  }

  const handleScroll = (): void => {
    if (ticking) return
    ticking = true
    window.requestAnimationFrame(read)
  }

  onMounted(() => {
    read()
    window.addEventListener('scroll', handleScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
  })

  return { y, isScrolled, isScrollingUp }
}
