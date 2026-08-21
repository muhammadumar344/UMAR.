<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useIsTouchDevice } from '@shared/lib/useMediaQuery'
import { useReducedMotion } from '@shared/lib/useReducedMotion'
import { lerp } from '@shared/lib/format'

/**
 * Custom cursor (spec 7): a precise dot plus a lagging ring that expands over
 * interactive elements and can show a label like VIEW or OPEN.
 *
 * Never mounted on touch devices, small screens, or under reduced motion — the
 * native cursor is left completely alone in those cases.
 */
const isTouch = useIsTouchDevice()
const prefersReducedMotion = useReducedMotion()

const isEnabled = ref(false)
const isVisible = ref(false)
const isActive = ref(false)
const label = ref('')

const dot = ref<HTMLElement | null>(null)
const ring = ref<HTMLElement | null>(null)

const target = { x: 0, y: 0 }
const ringPosition = { x: 0, y: 0 }
let frameId = 0

const handlePointerMove = (event: PointerEvent): void => {
  target.x = event.clientX
  target.y = event.clientY
  isVisible.value = true

  // Elements opt in via data-cursor="VIEW PROJECT" (spec 18).
  const interactive = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    'a, button, [role="button"], input, textarea, select, [data-cursor]',
  )

  isActive.value = interactive !== null
  label.value = interactive?.dataset['cursor'] ?? ''
}

const handleLeave = (): void => {
  isVisible.value = false
}

const render = (): void => {
  frameId = window.requestAnimationFrame(render)

  // Dot tracks exactly; ring lags for weight.
  ringPosition.x = lerp(ringPosition.x, target.x, 0.16)
  ringPosition.y = lerp(ringPosition.y, target.y, 0.16)

  if (dot.value) {
    dot.value.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`
  }

  if (ring.value) {
    ring.value.style.transform = `translate3d(${ringPosition.x}px, ${ringPosition.y}px, 0) translate(-50%, -50%)`
  }
}

const start = (): void => {
  isEnabled.value = true
  document.documentElement.classList.add('has-custom-cursor')
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  document.addEventListener('pointerleave', handleLeave)
  frameId = window.requestAnimationFrame(render)
}

const stop = (): void => {
  isEnabled.value = false
  document.documentElement.classList.remove('has-custom-cursor')
  window.removeEventListener('pointermove', handlePointerMove)
  document.removeEventListener('pointerleave', handleLeave)
  window.cancelAnimationFrame(frameId)
}

const evaluate = (): void => {
  const shouldEnable =
    !isTouch.value && !prefersReducedMotion.value && window.matchMedia('(width >= 1024px)').matches

  if (shouldEnable && !isEnabled.value) start()
  else if (!shouldEnable && isEnabled.value) stop()
}

onMounted(evaluate)
watch([isTouch, prefersReducedMotion], evaluate)
onBeforeUnmount(stop)
</script>

<template>
  <div v-if="isEnabled" aria-hidden="true">
    <div
      ref="dot"
      class="pointer-events-none fixed top-0 left-0 z-[90] h-1.5 w-1.5 rounded-full bg-ink transition-opacity duration-200"
      :class="[isVisible ? 'opacity-100' : 'opacity-0', isActive && 'opacity-0']"
    />

    <div
      ref="ring"
      class="pointer-events-none fixed top-0 left-0 z-[90] grid place-items-center rounded-full border border-ink/40 transition-[width,height,background-color,opacity,border-color] duration-300 ease-[var(--ease-out-soft)]"
      :class="[
        isVisible ? 'opacity-100' : 'opacity-0',
        label
          ? 'h-20 w-20 border-transparent bg-accent'
          : isActive
            ? 'h-11 w-11 border-transparent bg-ink/15'
            : 'h-8 w-8',
      ]"
    >
      <span
        v-if="label"
        class="font-mono text-[10px] font-medium tracking-[0.12em] text-white uppercase"
      >
        {{ label }}
      </span>
    </div>
  </div>
</template>
