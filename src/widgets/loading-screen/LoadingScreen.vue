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
 * The count is tied to real readiness, not a fixed timer — it eases toward 90%
 * while assets load, then completes as soon as the window fires `load`. If
 * everything is already cached the whole thing is over in a few frames, which
 * is the point: no artificial waiting.
 */
const { t } = useI18n()
const uiStore = useUiStore()
const { isAppLoading } = storeToRefs(uiStore)
const prefersReducedMotion = useReducedMotion()

const progress = ref(0)
const isLeaving = ref(false)

let frameId = 0
let handoffTimer = 0
let ceilingTimer = 0

const finish = (): void => {
  progress.value = 100
  isLeaving.value = true

  handoffTimer = window.setTimeout(
    () => uiStore.finishAppLoading(),
    prefersReducedMotion.value ? 0 : 520,
  )
}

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

  const tick = (): void => {
    // Ease toward the ceiling: fast at first, slower as it approaches.
    const ceiling = isLoaded ? 100 : 90
    const remaining = ceiling - progress.value

    progress.value = Math.min(ceiling, progress.value + Math.max(remaining * 0.06, 0.6))

    if (progress.value >= 99.5) {
      finish()
      return
    }

    frameId = window.requestAnimationFrame(tick)
  }

  frameId = window.requestAnimationFrame(tick)

  // Hard ceiling so a stalled asset can never trap the visitor behind the screen.
  ceilingTimer = window.setTimeout(markLoaded, 2500)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(frameId)
  window.clearTimeout(handoffTimer)
  window.clearTimeout(ceilingTimer)
})

const displayValue = (): string => String(Math.floor(progress.value)).padStart(2, '0')
</script>

<template>
  <Transition name="loader">
    <div
      v-if="isAppLoading"
      class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void"
      :class="isLeaving && 'is-leaving'"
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
.loader-mark {
  transition: transform 520ms var(--ease-out-soft);
}

/* Monogram scales down as the screen hands off to the page (spec 8). */
.is-leaving .loader-mark {
  transform: scale(0.82);
}

.loader-leave-active {
  transition: opacity 520ms var(--ease-out-soft);
}

.loader-leave-to {
  opacity: 0;
}
</style>
