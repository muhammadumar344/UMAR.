<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import CamelRow from './CamelRow.vue'
import { LOOKS, STOPS, windAt } from './road'
import { css, rgb } from './scene/colour'
import { PLACES } from './scene/places'
import type { World } from './scene/world'
import { at, night } from './state'

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const isFlat = ref(false)
const isLive = ref(false)
const sky = ref({ '--top': css(rgb('#ff7f6b')), '--low': css(rgb('#ffd3a4')), '--horizon': '42%' })

let world: World | null = null
let goal = 0
let isActive = true
let isGone = false

onMounted(async () => {
  try {
    if (!('DecompressionStream' in window)) throw new Error('Old browser')
    const { createWorld } = await import('./scene/world')
    if (isGone || !canvas.value) return
    world = createWorld(canvas.value, {
      start: goal,
      isStill: matchMedia('(prefers-reduced-motion: reduce)').matches,
      onFrame: (frame) => {
        at.value = frame.at
        isLive.value = true
        sky.value = {
          '--top': frame.top,
          '--low': frame.low,
          '--horizon': `${(frame.horizon * 100).toFixed(2)}%`,
        }
      },
    })
    world.setActive(isActive)
    world.setMoon(night.value.angle, night.value.light)
  } catch (error) {
    console.warn('Karvon: showing pictures instead of 3D', error)
    isFlat.value = true
    at.value = goal
  }
})
onUnmounted(() => {
  isGone = true
  world?.destroy()
})
watch(night, ({ angle, light }) => world?.setMoon(angle, light))

defineExpose({
  go: (next: number): void => {
    goal = next
    if (world) world.go(next)
    else at.value = next
  },
  setActive: (next: boolean): void => {
    isActive = next
    world?.setActive(next)
  },
})

/** Without 3D the hour of the day is still there: sky, ground and a row of camels between them. */
const flatSky = computed(() => {
  const here = Math.round(at.value)
  const [top, low] = PLACES[here]?.sky ?? ['#ff7f6b', '#ffd3a4']
  return { '--top': top, '--low': low, '--horizon': '58%', '--sand': LOOKS[here]?.sand }
})

/** Names rise from behind the horizon and set behind it, 0 is up and 1 is down. */
const sink = (index: number): string => {
  const { come, gone } = windAt(at.value, index)
  return (1 - come + gone).toFixed(3)
}
</script>

<template>
  <div class="track">
    <div
      class="stage"
      :class="{ 'is-flat': isFlat, 'is-live': isLive }"
      :style="isFlat ? flatSky : sky"
      aria-hidden="true"
    >
      <div
        v-for="(stop, index) in STOPS"
        v-show="Math.abs(at - index - 1) < 0.34"
        :key="stop.id"
        class="word"
        :class="`is-${stop.id}`"
        :style="{ color: LOOKS[index + 1]?.word, '--sink': sink(index + 1) }"
      >
        <span>{{ stop.parts[0] }}</span
        ><span>{{ stop.parts[1] }}</span>
      </div>
      <CamelRow v-if="isFlat" :riding="5" />
      <canvas v-else ref="canvas"></canvas>
    </div>
  </div>
</template>
