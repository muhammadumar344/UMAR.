<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProjectImage } from '@shared/types'
import { coverSources } from '@shared/lib/cover-sources.ts'

interface Props {
  image: ProjectImage
  /** Seed for the generated fallback so each project gets a stable gradient. */
  seed: string
  eager?: boolean
  /** How wide the picture is on the screen, for the `sizes` attribute. */
  sizes: string
}

const props = defineProps<Props>()

/**
 * Cover art with a generated fallback (spec 52). While a project has no image
 * — or if the file 404s — a deterministic gradient stands in, so a card is
 * never empty or broken.
 */
const hasFailed = ref(false)

const showImage = computed(() => props.image.src.length > 0 && !hasFailed.value)

/** Undefined for a cover from somewhere else: only our own have smaller copies. */
const sources = computed(() => coverSources(props.image.src))

/** Stable hue derived from the project id. */
const hue = computed(() => {
  let hash = 0
  for (let i = 0; i < props.seed.length; i += 1) {
    hash = (hash << 5) - hash + props.seed.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) % 360
})

const initials = computed(() =>
  props.seed
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <div class="relative h-full w-full overflow-hidden bg-base">
    <img
      v-if="showImage"
      :srcset="sources"
      :sizes="sources && sizes"
      :src="image.src"
      :alt="image.alt"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      class="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
      @error="hasFailed = true"
    />

    <div
      v-else
      class="grid h-full w-full place-items-center transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
      :style="{
        background: `radial-gradient(120% 120% at 25% 20%, hsl(${hue} 62% 22% / 0.85), transparent 62%), linear-gradient(140deg, hsl(${hue} 45% 12%), #0a0a0a 72%)`,
      }"
      role="img"
      :aria-label="image.alt"
    >
      <span class="text-5xl font-semibold tracking-tight text-white/[0.07]">{{ initials }}</span>

      <!-- Faint grid to keep the placeholder from reading as an error state -->
      <span
        class="absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
        style="
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.6) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.6) 1px, transparent 1px);
          background-size: 34px 34px;
        "
      />
    </div>
  </div>
</template>
