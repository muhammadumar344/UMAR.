<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useReducedMotion } from '@shared/lib/useReducedMotion'

interface Props {
  to: number
  duration?: number
  suffix?: string
}

const props = withDefaults(defineProps<Props>(), { duration: 1400 })

/**
 * Counts up when scrolled into view (spec 46). Uses rAF with an eased curve
 * rather than a fixed interval, and jumps straight to the final value under
 * reduced motion so the number is never withheld from the reader.
 */
const element = ref<HTMLElement | null>(null)
const displayed = ref(0)
const prefersReducedMotion = useReducedMotion()

let observer: IntersectionObserver | null = null
let frameId = 0

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)

const run = (): void => {
  const start = performance.now()

  const tick = (now: number): void => {
    const progress = Math.min((now - start) / props.duration, 1)
    displayed.value = Math.round(easeOutCubic(progress) * props.to)

    if (progress < 1) frameId = window.requestAnimationFrame(tick)
  }

  frameId = window.requestAnimationFrame(tick)
}

onMounted(() => {
  if (prefersReducedMotion.value) {
    displayed.value = props.to
    return
  }

  const target = element.value
  if (!target) return

  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return

      run()
      observer?.disconnect()
      observer = null
    },
    { threshold: 0.4 },
  )

  observer.observe(target)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.cancelAnimationFrame(frameId)
})
</script>

<template>
  <span ref="element" class="tabular-nums">{{ displayed }}{{ suffix }}</span>
</template>
