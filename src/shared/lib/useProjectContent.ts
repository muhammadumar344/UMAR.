import { computed, type ComputedRef, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Project, ProjectContent, ProjectMetric } from '@shared/types'

/**
 * Resolves a project's prose regardless of where it lives (task 2).
 *
 * Static projects keep their text in the i18n message files keyed by id, while
 * projects the admin published carry it inline. Components should never have to
 * know which is which, so this returns the same shape for both.
 */
export const useProjectContent = (
  project: Ref<Project | null>,
): ComputedRef<ProjectContent | null> => {
  const { t, tm, rt } = useI18n()

  const list = (key: string): string[] => {
    const raw = tm(key)
    if (!Array.isArray(raw)) return []
    return raw.map((item) => rt(item as Parameters<typeof rt>[0]))
  }

  const metrics = (key: string): ProjectMetric[] => {
    const raw = tm(key)
    if (!Array.isArray(raw)) return []

    return raw.map((entry) => {
      const item = entry as Record<string, Parameters<typeof rt>[0]>
      return {
        label: item['label'] ? rt(item['label']) : '',
        value: item['value'] ? rt(item['value']) : '',
      }
    })
  }

  return computed(() => {
    const current = project.value
    if (!current) return null

    // Admin-published projects carry their own copy.
    if (current.source === 'published') return current.content ?? null

    const key = `projects.${current.id}`

    return {
      summary: t(`${key}.summary`),
      statement: t(`${key}.statement`),
      overview: t(`${key}.overview`),
      problem: t(`${key}.problem`),
      solution: t(`${key}.solution`),
      role: t(`${key}.role`),
      challenges: list(`${key}.challenges`),
      process: list(`${key}.process`),
      features: list(`${key}.features`),
      results: metrics(`${key}.results`),
      architecture: t(`${key}.architecture`),
      captions: list(`${key}.captions`),
    }
  })
}

/** Card-level summary, resolved the same way. */
export const useProjectSummary = (project: Ref<Project>): ComputedRef<string> => {
  const { t } = useI18n()

  return computed(() =>
    project.value.source === 'published'
      ? (project.value.content?.summary ?? '')
      : t(`projects.${project.value.id}.summary`),
  )
}
