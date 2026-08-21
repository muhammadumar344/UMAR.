import { useI18n } from 'vue-i18n'

/**
 * Typed accessor for array messages (headline lines, paragraphs, feature lists).
 * vue-i18n returns arrays through `tm()` as raw message nodes, so each entry has
 * to be resolved with `rt()` before it can be rendered.
 */
export const useLocalizedList = (): ((key: string) => string[]) => {
  const { tm, rt } = useI18n()

  return (key: string): string[] => {
    const raw = tm(key)
    if (!Array.isArray(raw)) return []

    return raw.map((item) => rt(item as Parameters<typeof rt>[0]))
  }
}
