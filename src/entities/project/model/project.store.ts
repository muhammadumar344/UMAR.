import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Project, ProjectCategory } from '@shared/types'
import { projectService } from '@shared/api/projectService'

/** Projects plus the work-page filter state (spec 42). */
export const useProjectStore = defineStore('project', () => {
  const items = ref<Project[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const hasLoaded = ref(false)

  const categoryFilter = ref<ProjectCategory | 'all'>('all')
  const technologyFilter = ref<string>('all')

  const featured = computed(() => items.value.filter((project) => project.featured))

  const categories = computed<(ProjectCategory | 'all')[]>(() => [
    'all',
    ...new Set(items.value.map((project) => project.category)),
  ])

  const technologies = computed<string[]>(() => [
    'all',
    ...new Set(items.value.flatMap((project) => project.technologies)),
  ])

  const filtered = computed(() =>
    items.value.filter((project) => {
      const matchesCategory =
        categoryFilter.value === 'all' || project.category === categoryFilter.value
      const matchesTechnology =
        technologyFilter.value === 'all' || project.technologies.includes(technologyFilter.value)

      return matchesCategory && matchesTechnology
    }),
  )

  const isEmpty = computed(() => hasLoaded.value && items.value.length === 0)

  const loadProjects = async (force = false): Promise<void> => {
    if (hasLoaded.value && !force) return

    isLoading.value = true
    error.value = null

    const result = await projectService.getProjects()

    if (result.ok) {
      items.value = result.data
      hasLoaded.value = true
    } else {
      error.value = result.error.message
    }

    isLoading.value = false
  }

  const getBySlug = (slug: string): Project | undefined =>
    items.value.find((project) => project.slug === slug)

  const setCategoryFilter = (category: ProjectCategory | 'all'): void => {
    categoryFilter.value = category
  }

  const setTechnologyFilter = (technology: string): void => {
    technologyFilter.value = technology
  }

  const resetFilters = (): void => {
    categoryFilter.value = 'all'
    technologyFilter.value = 'all'
  }

  return {
    items,
    isLoading,
    error,
    hasLoaded,
    isEmpty,
    featured,
    filtered,
    categories,
    technologies,
    categoryFilter,
    technologyFilter,
    loadProjects,
    getBySlug,
    setCategoryFilter,
    setTechnologyFilter,
    resetFilters,
  }
})
