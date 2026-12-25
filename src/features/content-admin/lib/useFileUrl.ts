import { onScopeDispose, ref, shallowRef, watch } from 'vue'

/** A chosen file and an address to show it by, let go when the file changes. */
export const useFileUrl = () => {
  const file = shallowRef<Blob | null>(null)
  const url = ref('')

  const release = (): void => {
    if (url.value) URL.revokeObjectURL(url.value)
    url.value = ''
  }

  watch(file, (next) => {
    release()
    if (next) url.value = URL.createObjectURL(next)
  })
  onScopeDispose(release)

  return { file, url }
}
