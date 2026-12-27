<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { profile } from '@data/profile'
import { useUiStore } from '@shared/model/ui.store'
import { useReducedMotion } from '@shared/lib/useReducedMotion'

/**
 * Initial loading screen (spec 8): monogram + a 00→100 counter.
 *
 * The count is tied to real readiness, not a fixed timer: it eases toward 90
 * while assets load, then runs to the end as soon as the window fires `load`.
 *
 * It goes by the clock, not by frames. A slow phone draws fewer of them, so it
 * used to keep its visitor longest, even when everything was already there.
 */
const { t } = useI18n()
const uiStore = useUiStore()
const { isAppLoading } = storeToRefs(uiStore)
const prefersReducedMotion = useReducedMotion()

const progress = ref(0)

/** How fast the count nears its goal, in milliseconds: while loading, and at the end. */
const LOADING_PACE = 270
const FINAL_PACE = 60

/** A stalled asset may not keep the visitor behind the screen longer than this. */
const LONGEST_WAIT = 1200

let frameId = 0
let ceilingTimer = 0

onMounted(() => {
  // Respect reduced motion by skipping the sequence entirely.
  if (prefersReducedMotion.value) {
    uiStore.finishAppLoading()
    return
  }

  let isLoaded = document.readyState === 'complete'

  const markLoaded = (): void => {
    isLoaded = true
  }

  if (!isLoaded) window.addEventListener('load', markLoaded, { once: true })
  ceilingTimer = window.setTimeout(markLoaded, LONGEST_WAIT)

  let last = performance.now()

  const tick = (now: number): void => {
    // The full count has been on the screen: hand over to the page.
    if (progress.value === 100) {
      uiStore.finishAppLoading()
      return
    }

    const elapsed = Math.max(0, now - last)
    last = now

    const goal = isLoaded ? 100 : 90
    const pace = isLoaded ? FINAL_PACE : LOADING_PACE
    const next = goal - (goal - progress.value) * Math.exp(-elapsed / pace)

    progress.value = next > 98 ? 100 : next
    frameId = window.requestAnimationFrame(tick)
  }

  frameId = window.requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(frameId)
  window.clearTimeout(ceilingTimer)
})

const displayValue = (): string => String(Math.floor(progress.value)).padStart(2, '0')
</script>

<template>
  <Transition name="loader">
    <div
      v-if="isAppLoading"
      class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void"
      role="status"
      aria-live="polite"
      :aria-label="t('a11y.loading', { percent: Math.floor(progress) })"
    >
      <div class="loader-mark text-5xl font-semibold tracking-tight text-ink">
        {{ profile.initials }}<span class="text-accent">.</span>
      </div>

      <div class="mt-8 font-mono text-xs tracking-[0.3em] text-faint tabular-nums">
        {{ displayValue() }}
      </div>

      <!-- Progress hairline -->
      <div class="mt-6 h-px w-40 overflow-hidden bg-line">
        <div
          class="h-full bg-accent transition-[width] duration-150 ease-linear"
          :style="{ width: `${progress}%` }"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* The screen fades and its monogram scales down while the page takes over (spec 8). */
.loader-leave-active {
  pointer-events: none;
  transition: opacity 520ms var(--ease-out-soft);
}

.loader-leave-active .loader-mark {
  transition: transform 520ms var(--ease-out-soft);
}

.loader-leave-to {
  opacity: 0;
}

.loader-leave-to .loader-mark {
  transform: scale(0.82);
}
</style>
