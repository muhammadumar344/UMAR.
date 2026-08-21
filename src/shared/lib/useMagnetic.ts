import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@shared/model/settings.store'
import { useIsTouchDevice } from './useMediaQuery'

interface MagneticOptions {
  /** How far the element follows the pointer, as a fraction of the offset. */
  strength?: number
  /** Pointer distance (px) beyond the element bounds that still attracts. */
  radius?: number
}

/**
 * Pulls an element gently toward the pointer (spec 6/46).
 * Automatically inert on touch devices and when reduced motion is requested.
 */
export const useMagnetic = (
  target: Ref<HTMLElement | null>,
  options: MagneticOptions = {},
): { x: Ref<number>; y: Ref<number> } => {
  const { strength = 0.28, radius = 24 } = options

  const x = ref(0)
  const y = ref(0)

  const isTouch = useIsTouchDevice()
  const { prefersReducedMotion } = storeToRefs(useSettingsStore())

  const reset = (): void => {
    x.value = 0
    y.value = 0
  }

  const handlePointerMove = (event: PointerEvent): void => {
    const element = target.value
    if (!element) return

    const bounds = element.getBoundingClientRect()
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2

    const deltaX = event.clientX - centerX
    const deltaY = event.clientY - centerY

    const withinX = Math.abs(deltaX) <= bounds.width / 2 + radius
    const withinY = Math.abs(deltaY) <= bounds.height / 2 + radius

    if (withinX && withinY) {
      x.value = deltaX * strength
      y.value = deltaY * strength
    } else {
      reset()
    }
  }

  const isListening = ref(false)

  const start = (): void => {
    if (isListening.value) return
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    isListening.value = true
  }

  const stop = (): void => {
    if (!isListening.value) return
    window.removeEventListener('pointermove', handlePointerMove)
    isListening.value = false
    reset()
  }

  watch(
    [isTouch, prefersReducedMotion],
    ([touch, reducedMotion]) => {
      if (touch || reducedMotion) stop()
      else start()
    },
    { immediate: true },
  )

  onBeforeUnmount(stop)

  return { x, y }
}
