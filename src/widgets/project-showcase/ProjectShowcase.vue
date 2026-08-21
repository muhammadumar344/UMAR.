<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useProjectStore } from '@entities/project'
import { ProjectCard } from '@entities/project'
import { BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

/** Featured work on the home page (spec 17). */
const { t } = useI18n()
const projectStore = useProjectStore()
const { featured, isLoading, error } = storeToRefs(projectStore)

onMounted(() => {
  void projectStore.loadProjects()
})
</script>

<template>
  <section class="border-t border-line py-(--spacing-section)" aria-labelledby="work-heading">
    <div class="container-page">
      <ScrollReveal>
        <div class="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="work-heading"
            :eyebrow="t('work.eyebrow')"
            :title="t('work.homeTitle')"
            :subtitle="t('work.homeSubtitle')"
          />

          <BaseButton to="/work" variant="secondary" arrow class="shrink-0">{{
            t('common.viewAllWork')
          }}</BaseButton>
        </div>
      </ScrollReveal>

      <!-- Error state (spec 52) -->
      <p v-if="error" class="mt-12 text-sm text-danger">{{ error }}</p>

      <!-- Loading skeletons -->
      <div v-else-if="isLoading" class="mt-14 grid gap-6 md:grid-cols-2">
        <div
          v-for="n in 4"
          :key="n"
          class="h-96 animate-pulse rounded-2xl border border-line bg-surface"
        />
      </div>

      <!-- Empty state (spec 51) -->
      <p v-else-if="featured.length === 0" class="mt-12 text-muted">{{ t('work.preparing') }}</p>

      <div v-else class="mt-14 grid gap-6 md:grid-cols-2">
        <ScrollReveal
          v-for="(project, index) in featured"
          :key="project.id"
          :delay="(index % 2) * 90"
        >
          <ProjectCard :project="project" :eager="index < 2" />
        </ScrollReveal>
      </div>
    </div>
  </section>
</template>
