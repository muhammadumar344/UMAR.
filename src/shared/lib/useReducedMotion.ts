import { storeToRefs } from 'pinia'
import type { Ref } from 'vue'
import { useSettingsStore } from '@shared/model/settings.store'

/**
 * Convenience wrapper so components don't each reach into the settings store.
 * Resolves the OS preference plus any explicit visitor override (spec 36).
 */
export const useReducedMotion = (): Ref<boolean> => {
  const { prefersReducedMotion } = storeToRefs(useSettingsStore())
  return prefersReducedMotion
}
