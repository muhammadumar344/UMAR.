import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createId } from '@shared/lib/id'

export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  tone: ToastTone
  message: string
}

export type ModalName = 'project-request' | 'contact' | null

/**
 * Cross-cutting interface state: overlays, toasts and the app-shell loading
 * flag (spec 42). Deliberately free of business logic.
 */
export const useUiStore = defineStore('ui', () => {
  const isAppLoading = ref(true)
  const isMobileMenuOpen = ref(false)
  const activeModal = ref<ModalName>(null)
  const toasts = ref<Toast[]>([])

  const finishAppLoading = (): void => {
    isAppLoading.value = false
  }

  const toggleMobileMenu = (force?: boolean): void => {
    isMobileMenuOpen.value = force ?? !isMobileMenuOpen.value
  }

  const openModal = (name: Exclude<ModalName, null>): void => {
    activeModal.value = name
  }

  const closeModal = (): void => {
    activeModal.value = null
  }

  const dismissToast = (id: string): void => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  const notify = (message: string, tone: ToastTone = 'info', duration = 4000): string => {
    const id = createId('toast')
    toasts.value = [...toasts.value, { id, tone, message }]

    if (duration > 0) {
      window.setTimeout(() => dismissToast(id), duration)
    }

    return id
  }

  return {
    isAppLoading,
    isMobileMenuOpen,
    activeModal,
    toasts,
    finishAppLoading,
    toggleMobileMenu,
    openModal,
    closeModal,
    notify,
    dismissToast,
  }
})
