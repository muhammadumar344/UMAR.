<script setup lang="ts">
import { ref, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { Project, ProjectStatus } from '@shared/types'
import type { BadgeTone } from '@shared/ui'
import { AppIcon, BaseBadge, TechnologyBadge } from '@shared/ui'
import { useGsap } from '@shared/lib/useGsap'
import { useProjectSummary } from '@shared/lib/useProjectContent'
import ProjectCover from './ProjectCover.vue'

interface Props {
  project: Project
  /** First card in a viewport gets an eager image to help LCP. */
  eager?: boolean
  /**
   * Heading level for the project name. Cards sit under an h2 section heading
   * on the home page (so h3), but directly under the page h1 on /work (so h2).
   * Keeping this configurable avoids a skipped heading level (spec 36).
   */
  headingLevel?: 2 | 3
}

const props = withDefaults(defineProps<Props>(), { headingLevel: 3 })

const { t } = useI18n()

/** Works for both static (i18n) and admin-published projects. */
const summary = useProjectSummary(toRef(props, 'project'))

/**
 * The cover drifts vertically inside its fixed frame as the card crosses the
 * viewport. Because the frame clips, this reads as depth rather than movement.
 */
const card = ref<HTMLElement | null>(null)

useGsap(card, ({ gsap, self }) => {
  const cover = self.selector?.('.card-cover')
  if (!cover?.length) return

  gsap.fromTo(
    cover,
    { yPercent: -6 },
    {
      yPercent: 6,
      ease: 'none',
      scrollTrigger: { trigger: card.value, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
})

const statusTone: Record<ProjectStatus, BadgeTone> = {
  completed: 'neutral',
  'in-progress': 'accent',
  'coming-soon': 'warning',
}
</script>

<template>
  <article ref="card" class="group relative">
    <RouterLink
      :to="`/work/${project.slug}`"
      class="block overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-400 ease-[var(--ease-out-soft)] hover:-translate-y-1.5 hover:border-line-strong hover:shadow-[0_24px_60px_-32px_rgba(0,0,0,1)]"
      :data-cursor="t('common.cursorView')"
      :aria-label="t('a11y.viewCaseStudy', { name: project.name })"
    >
      <!-- Cover -->
      <div class="aspect-[16/10] overflow-hidden">
        <div class="card-cover h-[112%] w-full">
          <!-- A tenth wider than the card: the cover is taller than its frame. -->
          <ProjectCover
            :image="project.cover"
            :seed="project.id"
            :eager="eager"
            sizes="(width < 768px) 104vw, (width < 1344px) 52vw, 704px"
          />
        </div>
      </div>

      <!-- Body -->
      <div class="p-6">
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] tracking-[0.14em] text-faint uppercase">
              {{ t(`project.category.${project.category}`) }} · {{ project.year }}
            </p>
            <!-- Beside the name, not on the cover: covers carry their own lettering. -->
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <component :is="`h${headingLevel}`" class="text-xl font-semibold text-ink">
                {{ project.name }}
              </component>
              <BaseBadge v-if="project.concept" tone="warning" size="sm">
                {{ t('project.concept') }}
              </BaseBadge>
              <BaseBadge v-else :tone="statusTone[project.status]" size="sm">
                {{ t(`project.status.${project.status}`) }}
              </BaseBadge>
            </div>
          </div>

          <span
            class="mt-1 shrink-0 text-muted transition-all duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          >
            <AppIcon name="arrow-up-right" :size="20" />
          </span>
        </div>

        <p class="mt-3 text-sm leading-relaxed text-pretty text-muted">
          {{ summary }}
        </p>

        <ul class="mt-5 flex flex-wrap gap-1.5">
          <li v-for="tech in project.technologies.slice(0, 4)" :key="tech">
            <TechnologyBadge :name="tech" subtle />
          </li>
          <li v-if="project.technologies.length > 4">
            <TechnologyBadge :name="`+${project.technologies.length - 4}`" subtle />
          </li>
        </ul>
      </div>
    </RouterLink>
  </article>
</template>
