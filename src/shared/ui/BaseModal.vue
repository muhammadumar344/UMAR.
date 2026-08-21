<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFocusTrap } from '@shared/lib/useFocusTrap'
import { useScrollLock } from '@shared/lib/useScrollLock'
import { useReducedMotion } from '@shared/lib/useReducedMotion'
import AppIcon from './AppIcon.vue'

interface Props {
  title: string
  /** Hide the visible title but keep it for screen readers. */
  hideTitle?: boolean
  size?: 'sm' | 'md' | 'lg' | 'full'
  /** Set false for flows that must not be dismissed by a stray click. */
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closeOnBackdrop: true,
})

const { t } = useI18n()

const isOpen = defineModel<boolean>('open', { default: false })

const panel = ref<HTMLElement | null>(null)
const titleId = useId()

const prefersReducedMotion = useReducedMotion()

useFocusTrap(panel, isOpen)
useScrollLock(isOpen)

const close = (): void => {
  isOpen.value = false
}

const handleBackdrop = (): void => {
  if (props.closeOnBackdrop) close()
}

const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  full: 'max-w-5xl',
}

const transitionName = computed(() => (prefersReducedMotion.value ? 'modal-instant' : 'modal'))
</script>

<template>
  <Teleport to="body">
    <Transition :name="transitionName">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @keydown.esc="close"
      >
        <div
          class="absolute inset-0 bg-black/70 backdrop-blur-sm"
          aria-hidden="true"
          @click="handleBackdrop"
        />

        <div
          ref="panel"
          tabindex="-1"
          class="relative z-10 max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-line bg-surface shadow-2xl outline-none"
          :class="sizeClasses[size]"
        >
          <div class="flex items-start justify-between gap-4 p-6 pb-0">
            <h2
              :id="titleId"
              class="text-h3 font-semibold text-ink"
              :class="hideTitle && 'sr-only'"
            >
              {{ title }}
            </h2>

            <button
              type="button"
              class="-mt-1 -mr-1 shrink-0 rounded-lg p-2 text-muted transition-colors duration-200 hover:bg-white/5 hover:text-ink"
              :aria-label="t('a11y.closeDialog')"
              @click="close"
            >
              <AppIcon name="x" :size="18" />
            </button>
          </div>

          <div class="p-6">
            <slot />
          </div>

          <div v-if="$slots.footer" class="border-t border-line p-6">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 220ms var(--ease-out-soft);
}

.modal-enter-active > div:last-child,
.modal-leave-active > div:last-child {
  transition:
    opacity 220ms var(--ease-out-soft),
    transform 260ms var(--ease-out-soft);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div:last-child,
.modal-leave-to > div:last-child {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

.modal-instant-enter-active,
.modal-instant-leave-active {
  transition: opacity 1ms linear;
}

.modal-instant-enter-from,
.modal-instant-leave-to {
  opacity: 0;
}
</style>
