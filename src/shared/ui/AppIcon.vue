<script setup lang="ts">
import { computed } from 'vue'
import { brandPaths, iconRegistry } from './icon-registry'

interface Props {
  /** Kebab-case icon name from the registry, e.g. 'arrow-right' or 'github'. */
  name: string
  size?: number | string
  strokeWidth?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 20,
  strokeWidth: 1.75,
})

const brandPath = computed(() => brandPaths[props.name] ?? null)
const component = computed(() => iconRegistry[props.name] ?? null)
</script>

<template>
  <!-- Brand marks are filled paths; lucide icons are stroked. -->
  <svg
    v-if="brandPath"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="brandPath" />
  </svg>

  <component
    :is="component"
    v-else-if="component"
    :size="size"
    :stroke-width="strokeWidth"
    aria-hidden="true"
    focusable="false"
  />

  <!-- Unknown name renders nothing rather than a broken glyph (spec 52). -->
</template>
