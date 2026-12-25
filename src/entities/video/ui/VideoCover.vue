<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Video } from '@shared/types'
import { useMediaQuery } from '@shared/lib/useMediaQuery'
import { AppIcon } from '@shared/ui'

/**
 * The still picture of a video. Under a resting pointer it plays a few silent
 * seconds. Without a picture a soft gradient stands in, as on the project covers.
 */
interface Props {
  video: Video
  /** How wide it is on the screen, for the `sizes` attribute. */
  sizes: string
  eager?: boolean
  /** Leaves out the play mark, for covers too small to carry one. */
  plain?: boolean
}

const props = defineProps<Props>()

const canPreview = useMediaQuery('(hover: hover) and (prefers-reduced-motion: no-preference)')
const isResting = ref(false)
const isMoving = ref(false)
const hasFailed = ref(false)

/** A wide picture is shown whole, on a blurred copy of itself where the place is taller. */
const isWhole = computed(() => props.video.shape === 'wide' && !props.plain)

const rest = (): void => {
  isResting.value = true
}

const leave = (): void => {
  isResting.value = false
  isMoving.value = false
}

/** Built-in covers come in two sizes. */
const sources = computed(() =>
  /^\/films\/.+-720\.webp$/.test(props.video.poster)
    ? `${props.video.poster.replace('-720.', '-360.')} 360w, ${props.video.poster} 720w`
    : undefined,
)
</script>

<template>
  <div
    class="relative h-full w-full overflow-hidden bg-base"
    @pointerenter="rest"
    @pointerleave="leave"
  >
    <template v-if="video.poster && !hasFailed">
      <img
        v-if="isWhole"
        :src="video.poster"
        loading="lazy"
        decoding="async"
        alt=""
        class="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl"
      />
      <img
        :srcset="sources"
        :src="video.poster"
        :sizes="sizes"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
        alt=""
        class="relative h-full w-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
        :class="isWhole ? 'object-contain' : 'object-cover'"
        @error="hasFailed = true"
      />
    </template>

    <div v-else class="no-picture grid h-full w-full place-items-center">
      <AppIcon v-if="plain" name="play" :size="18" class="fill-current text-white/25" />
    </div>

    <video
      v-if="video.preview && canPreview && isResting"
      :src="video.preview"
      autoplay
      muted
      loop
      playsinline
      tabindex="-1"
      aria-hidden="true"
      class="absolute inset-0 h-full w-full scale-[1.04] transition-opacity duration-300"
      :class="[isMoving ? 'opacity-100' : 'opacity-0', isWhole ? 'object-contain' : 'object-cover']"
      @playing="isMoving = true"
    />

    <span
      v-if="!plain"
      class="absolute right-3 bottom-3 grid h-11 w-11 place-items-center rounded-full border border-line-strong bg-void/60 text-ink backdrop-blur-md transition-all duration-300 ease-[var(--ease-out-soft)] group-hover:border-accent group-hover:bg-accent group-hover:text-white"
    >
      <AppIcon name="play" :size="17" class="translate-x-px fill-current" />
    </span>
  </div>
</template>

<style scoped>
.no-picture {
  background:
    radial-gradient(
      120% 120% at 25% 20%,
      color-mix(in srgb, var(--color-accent) 34%, transparent),
      transparent 62%
    ),
    linear-gradient(140deg, color-mix(in srgb, var(--color-accent) 16%, #0a0a0a), #0a0a0a 72%);
}
</style>
