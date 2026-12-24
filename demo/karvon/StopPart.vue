<script setup lang="ts">
import { computed } from 'vue'
import { windAt, type Stop } from './road'
import { at } from './state'
import { STORIES } from './stories'

const props = defineProps<{ stop: Stop; index: number }>()

const story = computed(() => STORIES[props.stop.id])
const wind = computed(() => windAt(at.value, props.index))
const state = computed(() => {
  if (wind.value.come < 1) return 'is-coming'
  return wind.value.gone > 0 ? 'is-going' : 'is-here'
})
</script>

<template>
  <section :id="stop.id" class="stop" data-place>
    <div
      v-if="story"
      class="pinned blown"
      :class="state"
      :style="{ '--wind': wind.come < 1 ? wind.come : wind.gone }"
    >
      <h2>{{ index }}-kun. {{ story.title }}</h2>
      <p>{{ story.text }}</p>
    </div>
  </section>
</template>
