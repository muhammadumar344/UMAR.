<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useProjectStore, ProjectCard } from '@entities/project'
import { ProjectFilter } from '@features/project-filter'
import { BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

const { t } = useI18n()
const projectStore = useProjectStore()
const { items, filtered, categories, categoryFilter, isLoading, error } = storeToRefs(projectStore)

onMounted(() => {
  void projectStore.loadProjects()
})

/** Count per category so the filter chips can show totals. */
const counts = computed<Record<string, number>>(() => {
  const result: Record<string, number> = { all: items.value.length }

  for (const project of items.value) {
    result[project.category] = (result[project.category] ?? 0) + 1
  }

  return result
})
</script>

<template>
  <section class="pt-32 pb-(--spacing-section)" aria-labelledby="work-page-heading">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          id="work-page-heading"
          :level="1"
          :eyebrow="t('work.eyebrow')"
          :title="t('work.pageTitle')"
          :subtitle="t('work.pageSubtitle')"
        />
      </ScrollReveal>

      <ScrollReveal :delay="100">
        <div class="mt-10">
          <ProjectFilter
            :categories="categories"
            :active="categoryFilter"
            :counts="counts"
            @change="projectStore.setCategoryFilter"
          />
        </div>
      </ScrollReveal>

      <p v-if="error" class="mt-12 text-sm text-danger">{{ error }}</p>

      <div v-else-if="isLoading" class="mt-12 grid gap-6 md:grid-cols-2">
        <div
          v-for="n in 4"
          :key="n"
          class="h-96 animate-pulse rounded-2xl border border-line bg-surface"
        />
      </div>

      <!-- No projects at all vs. none matching the filter are different states -->
      <div v-else-if="items.length === 0" class="mt-16 text-muted">{{ t('work.preparing') }}</div>

      <div v-else-if="filtered.length === 0" class="mt-16 flex flex-col items-start gap-5">
        <p class="text-muted">{{ t('work.emptyCategory') }}</p>
        <BaseButton variant="secondary" size="sm" @click="projectStore.resetFilters()">{{
          t('work.showAll')
        }}</BaseButton>
      </div>

      <div v-else class="mt-12 grid gap-6 md:grid-cols-2">
        <ScrollReveal
          v-for="(project, index) in filtered"
          :key="project.id"
          :delay="(index % 2) * 90"
        >
          <ProjectCard :project="project" :eager="index < 2" :heading-level="2" />
        </ScrollReveal>
      </div>
    </div>
  </section>
</template>
