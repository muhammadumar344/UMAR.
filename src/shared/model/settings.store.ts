import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { StorageKeys } from '@shared/config'
import { storageService } from '@shared/api/storageService'

interface PersistedSettings {
  /** User override for motion. `null` means "follow the OS setting". */
  reduceMotion: boolean | null
  /** User override for WebGL scenes. `null` means "decide from device capability". */
  enable3d: boolean | null
}

const defaults: PersistedSettings = { reduceMotion: null, enable3d: null }

/**
 * Viewer preferences (spec 42). The OS `prefers-reduced-motion` setting always
 * wins unless the visitor explicitly overrides it here (spec 36).
 */
export const useSettingsStore = defineStore('settings', () => {
  const stored = storageService.read<PersistedSettings>(StorageKeys.settings, defaults)
  const initial = stored.ok ? stored.data : defaults

  const reduceMotionOverride = ref<boolean | null>(initial.reduceMotion)
  const enable3dOverride = ref<boolean | null>(initial.enable3d)

  const systemPrefersReducedMotion = ref(false)
  const deviceSupports3d = ref(true)

  const prefersReducedMotion = computed(
    () => reduceMotionOverride.value ?? systemPrefersReducedMotion.value,
  )

  const is3dEnabled = computed(
    () => (enable3dOverride.value ?? deviceSupports3d.value) && !prefersReducedMotion.value,
  )

  const setSystemPrefersReducedMotion = (value: boolean): void => {
    systemPrefersReducedMotion.value = value
  }

  const setDeviceSupports3d = (value: boolean): void => {
    deviceSupports3d.value = value
  }

  const setReduceMotion = (value: boolean | null): void => {
    reduceMotionOverride.value = value
  }

  const setEnable3d = (value: boolean | null): void => {
    enable3dOverride.value = value
  }

  watch([reduceMotionOverride, enable3dOverride], ([reduceMotion, enable3d]) => {
    storageService.write<PersistedSettings>(StorageKeys.settings, { reduceMotion, enable3d })
  })

  return {
    prefersReducedMotion,
    is3dEnabled,
    reduceMotionOverride,
    enable3dOverride,
    deviceSupports3d,
    setSystemPrefersReducedMotion,
    setDeviceSupports3d,
    setReduceMotion,
    setEnable3d,
  }
})
