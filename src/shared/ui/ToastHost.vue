<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useUiStore, type ToastTone } from '@shared/model/ui.store'
import AppIcon from './AppIcon.vue'

/**
 * Mounted once in the app shell. Components raise toasts through
 * `uiStore.notify()` rather than rendering their own (spec 42).
 */
const { t } = useI18n()
const uiStore = useUiStore()
const { toasts } = storeToRefs(uiStore)

const toneIcon: Record<ToastTone, string> = {
  success: 'circle-check',
  error: 'circle-alert',
  info: 'circle-alert',
}

const toneClasses: Record<ToastTone, string> = {
  success: 'text-positive',
  error: 'text-danger',
  info: 'text-accent',
}
</script>

<template>
  <!-- Polite live region: announced without interrupting the current task. -->
  <div
    class="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:bottom-6"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-elevated p-4 shadow-2xl backdrop-blur-xl"
      >
        <AppIcon
          :name="toneIcon[toast.tone]"
          :size="18"
          class="mt-px shrink-0"
          :class="toneClasses[toast.tone]"
        />

        <p class="flex-1 text-sm text-ink">{{ toast.message }}</p>

        <button
          type="button"
          class="shrink-0 rounded-md p-1 text-faint transition-colors duration-200 hover:text-ink"
          :aria-label="t('a11y.dismissNotification')"
          @click="uiStore.dismissToast(toast.id)"
        >
          <AppIcon name="x" :size="14" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 260ms var(--ease-out-soft),
    transform 260ms var(--ease-out-soft);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

/* Keeps remaining toasts from jumping when one is dismissed. */
.toast-move {
  transition: transform 260ms var(--ease-out-soft);
}
</style>
