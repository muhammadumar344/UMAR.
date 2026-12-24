<script setup lang="ts">
import { computed } from 'vue'
import { food } from './food'
import type { Food } from './schedule'

/** A dish seen from above on a cobalt-rimmed plate. */
const props = defineProps<{ kind: Food; rim: number }>()

const shapes = computed(() => food[props.kind])

const petals = computed(() => {
  const count = [24, 18, 30][props.rim % 3] ?? 24
  return Array.from({ length: count }, (_, i) => (i / count) * 360)
})
</script>

<template>
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="101" cy="104" r="96" fill="#26200f" opacity="0.16" />
    <circle cx="100" cy="100" r="96" fill="#fcfcf7" />
    <circle cx="100" cy="100" r="93" fill="none" stroke="#1f3f97" stroke-width="3" />
    <g v-for="angle in petals" :key="angle" :transform="`rotate(${angle} 100 100)`">
      <ellipse v-if="rim % 3 === 0" cx="100" cy="18" rx="4.200" ry="7.500" fill="#1f3f97" />
      <path v-else-if="rim % 3 === 1" d="M100 10l9 13H91Z" fill="#1f3f97" />
      <template v-else>
        <circle cx="100" cy="14" r="2.800" fill="#1f3f97" />
        <circle cx="100" cy="23" r="1.800" fill="#c9972e" />
      </template>
    </g>
    <circle cx="100" cy="100" r="70" fill="none" stroke="#c9972e" stroke-width="1.500" />
    <circle cx="100" cy="100" r="66" fill="#f1f1e8" />
    <component :is="shape.tag" v-for="(shape, i) in shapes" :key="i" v-bind="shape.attrs" />
  </svg>
</template>
