<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { skills, skillCategories } from '@data/skills'
import type { SkillCategory } from '@shared/types'
import { ScrollReveal, SectionHeading } from '@shared/ui'

/**
 * Skills as interactive cards, not progress bars (spec 16). Each card explains
 * what the technology lets a client ship, and reveals that line on hover/focus.
 */
type Filter = SkillCategory | 'All'

const { t } = useI18n()

const activeCategory = ref<Filter>('All')
const filters: Filter[] = ['All', ...skillCategories]

const visibleSkills = computed(() =>
  activeCategory.value === 'All'
    ? skills
    : skills.filter((skill) => skill.category === activeCategory.value),
)

const filterLabel = (filter: Filter): string =>
  filter === 'All' ? t('skills.all') : t(`skills.categories.${filter}`)
</script>

<template>
  <section class="border-t border-line py-(--spacing-section)" aria-labelledby="skills-heading">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          id="skills-heading"
          :eyebrow="t('skills.eyebrow')"
          :title="t('skills.title')"
          :subtitle="t('skills.subtitle')"
        />
      </ScrollReveal>

      <ScrollReveal :delay="100">
        <div class="mt-10 flex flex-wrap gap-2" role="group" :aria-label="t('a11y.filterSkills')">
          <button
            v-for="filter in filters"
            :key="filter"
            type="button"
            class="rounded-full border px-4 py-2 text-sm transition-all duration-200"
            :class="
              activeCategory === filter
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-line text-muted hover:border-line-strong hover:text-ink'
            "
            :aria-pressed="activeCategory === filter"
            @click="activeCategory = filter"
          >
            {{ filterLabel(filter) }}
          </button>
        </div>
      </ScrollReveal>

      <ul class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="skill in visibleSkills"
          :key="skill.id"
          class="skill-card group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-all duration-300 ease-[var(--ease-out-soft)] focus-within:border-accent/40 hover:-translate-y-1 hover:border-accent/40"
          tabindex="0"
        >
          <span
            class="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/[0.09] to-transparent opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
            aria-hidden="true"
          />

          <div class="relative flex items-start justify-between gap-4">
            <h3 class="text-lg font-semibold text-ink">{{ skill.name }}</h3>
            <span class="font-mono text-[10px] tracking-[0.12em] text-faint uppercase">
              {{ t(`skills.categories.${skill.category}`) }}
            </span>
          </div>

          <p class="relative mt-3 text-sm leading-relaxed text-muted">
            {{ t(`skills.items.${skill.id}`) }}
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>
