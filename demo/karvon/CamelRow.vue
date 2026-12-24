<script setup lang="ts">
import { computed } from 'vue'
import { CAMEL, RIDER } from './shapes'
import { GROUP } from './tours'

/** Twelve camels of one caravan: some have riders, some wait for theirs. */
const props = defineProps<{ riding: number; yours?: number }>()

const camels = computed(() =>
  Array.from({ length: GROUP }, (_, index) => {
    if (index < props.riding) return 'is-taken'
    return index < props.riding + (props.yours ?? 0) ? 'is-yours' : 'is-free'
  }),
)
</script>

<template>
  <div class="camels" aria-hidden="true">
    <svg
      v-for="(state, index) in camels"
      :key="index"
      :class="state"
      :viewBox="state === 'is-free' ? CAMEL.box : RIDER.box"
    >
      <path :d="state === 'is-free' ? CAMEL.path : RIDER.path" />
    </svg>
  </div>
</template>
