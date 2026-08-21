import { onBeforeUnmount, watch, type Ref } from 'vue'

/**
 * Locks body scroll while an overlay is open, compensating for the scrollbar
 * width so the page behind does not shift sideways.
 */
export const useScrollLock = (isLocked: Ref<boolean>): void => {
  let previousOverflow = ''
  let previousPaddingRight = ''
  let isLockApplied = false

  const lock = (): void => {
    if (isLockApplied) return

    const { body, documentElement } = document
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth

    previousOverflow = body.style.overflow
    previousPaddingRight = body.style.paddingRight

    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`
    }

    isLockApplied = true
  }

  const unlock = (): void => {
    if (!isLockApplied) return

    document.body.style.overflow = previousOverflow
    document.body.style.paddingRight = previousPaddingRight
    isLockApplied = false
  }

  watch(isLocked, (locked) => {
    if (locked) lock()
    else unlock()
  })

  onBeforeUnmount(unlock)
}
