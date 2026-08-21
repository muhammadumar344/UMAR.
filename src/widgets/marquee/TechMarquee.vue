<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { marqueeTechnologies } from '@data/projects'
import { useGsap } from '@shared/lib/useGsap'

const { t } = useI18n()

/**
 * Infinite marquee (spec 14) driven by GSAP rather than a CSS keyframe, so it
 * can react to the scroll:
 *
 *   - it always drifts at a base speed
 *   - scrolling adds velocity on top, and the direction follows the scroll
 *   - `gsap.utils.wrap` makes the loop seamless without cloning maths
 *
 * The list is rendered twice so the wrap point is invisible. The duplicate is
 * `aria-hidden` so screen readers hear each technology once.
 */
const items = [...marqueeTechnologies, ...marqueeTechnologies]

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)

useGsap(root, ({ gsap, ScrollTrigger }) => {
  const element = track.value
  if (!element) return

  // Half the track is one full copy of the list.
  const wrap = gsap.utils.wrap(-element.offsetWidth / 2, 0)
  const xTo = gsap.quickSetter(element, 'x', 'px')

  let position = 0
  let direction = 1
  let boost = 0
  const baseSpeed = 0.6

  // A full-page trigger reports both scroll direction and velocity.
  const trigger = ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      direction = self.direction
      boost = Math.min(Math.abs(self.getVelocity()) / 900, 12)
    },
  })

  const tick = (_time: number, deltaTime: number): void => {
    // deltaTime keeps the speed frame-rate independent.
    position -= (baseSpeed + boost) * direction * (deltaTime / 16.7)
    // Velocity decays so the marquee eases back to its base speed.
    boost *= 0.94
    xTo(wrap(position))
  }

  gsap.ticker.add(tick)

  return () => {
    gsap.ticker.remove(tick)
    trigger.kill()
  }
})
</script>

<template>
  <section
    ref="root"
    class="marquee overflow-hidden border-b border-line bg-base py-8"
    :aria-label="t('a11y.technologiesLabel')"
  >
    <div ref="track" class="marquee-track flex w-max items-center gap-14">
      <span
        v-for="(tech, index) in items"
        :key="`${tech}-${index}`"
        class="text-xl font-medium whitespace-nowrap text-faint transition-colors duration-300 hover:text-ink md:text-2xl"
        :aria-hidden="index >= marqueeTechnologies.length"
      >
        {{ tech }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.marquee-track {
  padding-right: 3.5rem;
  will-change: transform;
}

/*
 * Reduced motion: GSAP never starts, so the track would sit still anyway.
 * This just drops the will-change hint.
 */
@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    will-change: auto;
  }
}
</style>
