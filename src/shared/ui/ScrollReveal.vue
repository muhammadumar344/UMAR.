<script setup lang="ts">
import { ref } from 'vue'
import { useGsap } from '@shared/lib/useGsap'
import { EASE } from '@shared/lib/gsap'

interface Props {
  /** Stagger offset in seconds/1000. Use the index when revealing a list. */
  delay?: number
  /** Travel distance in px. */
  distance?: number
  /** How far into the viewport the element must be before it plays. */
  start?: string
  as?: 'div' | 'section' | 'li' | 'article' | 'span'
  /** Adds a slight scale-up, for cards and media. */
  scale?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  delay: 0,
  distance: 32,
  start: 'top 88%',
  as: 'div',
})

/**
 * Scroll-triggered reveal (spec 31), driven by GSAP ScrollTrigger.
 *
 * `once: true` means the trigger self-destructs after playing, so a long page
 * never accumulates live scroll listeners. Under reduced motion `useGsap`
 * never runs the setup, and the CSS below leaves the element fully visible.
 */
const element = ref<HTMLElement | null>(null)

useGsap(element, ({ gsap }) => {
  const target = element.value
  if (!target) return

  gsap.fromTo(
    target,
    {
      opacity: 0,
      y: props.distance,
      scale: props.scale ? 0.97 : 1,
    },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.9,
      delay: props.delay / 1000,
      ease: EASE.out,
      scrollTrigger: {
        trigger: target,
        start: props.start,
        once: true,
      },
    },
  )
})
</script>

<template>
  <component :is="as" ref="element" class="reveal">
    <slot />
  </component>
</template>

<style scoped>
/*
 * GSAP sets the starting state itself. This only hides content for the brief
 * moment before the tween is created, and is disabled entirely under reduced
 * motion so nothing can get stuck invisible.
 */
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    will-change: transform, opacity;
  }
}
</style>
