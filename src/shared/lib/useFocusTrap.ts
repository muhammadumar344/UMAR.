import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const getFocusable = (container: HTMLElement): HTMLElement[] =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.offsetParent !== null || element.getClientRects().length > 0,
  )

/**
 * Keeps Tab focus inside an open overlay and restores it on close (spec 36).
 */
export const useFocusTrap = (container: Ref<HTMLElement | null>, isActive: Ref<boolean>): void => {
  let previouslyFocused: HTMLElement | null = null

  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab') return

    const element = container.value
    if (!element) return

    const focusable = getFocusable(element)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (!first || !last) {
      event.preventDefault()
      return
    }

    // Wrap around at both ends so focus can never escape the overlay.
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const activate = async (): Promise<void> => {
    previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    await nextTick()

    const element = container.value
    if (!element) return

    const [first] = getFocusable(element)
    ;(first ?? element).focus()

    document.addEventListener('keydown', handleKeydown)
  }

  const deactivate = (): void => {
    document.removeEventListener('keydown', handleKeydown)
    previouslyFocused?.focus()
    previouslyFocused = null
  }

  watch(isActive, (active) => {
    if (active) void activate()
    else deactivate()
  })

  onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeydown)
  })
}
