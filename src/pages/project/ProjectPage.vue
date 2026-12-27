<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import type { Project } from '@shared/types'
import { projectService } from '@shared/api'
import { applyHead } from '@shared/lib'
import { useProjectContent } from '@shared/lib/useProjectContent'
import { useGsap } from '@shared/lib/useGsap'
import { site } from '@shared/config'
import { ProjectCover } from '@entities/project'
import { AppIcon, BaseBadge, BaseButton, ScrollReveal, TechnologyBadge } from '@shared/ui'

/**
 * Full case study (spec 19). Structure comes from the service layer; every
 * sentence comes from the i18n message files keyed by project id.
 */
const route = useRoute()
const { t, locale } = useI18n()

const project = ref<Project | null>(null)
const nextProject = ref<Project | null>(null)
const errorMessage = ref<string | null>(null)
const isLoading = ref(true)

const slug = computed(() => String(route.params['slug'] ?? ''))

/**
 * Case-study prose. `useProjectContent` returns the same shape whether the text
 * comes from the i18n files (static projects) or from the project itself
 * (projects published from the admin panel).
 */
const content = useProjectContent(project)

const setHead = (current: Project): void => {
  applyHead({
    title: `${current.name} — ${site.shortName.replace('.', '')}`,
    description: content.value?.statement ?? content.value?.summary ?? '',
    path: `/work/${current.slug}`,
  })
}

const load = async (currentSlug: string): Promise<void> => {
  isLoading.value = true
  errorMessage.value = null

  const result = await projectService.getProjectBySlug(currentSlug)

  if (result.ok) {
    project.value = result.data
    setHead(result.data)

    const next = await projectService.getNextProject(currentSlug)
    nextProject.value = next.ok ? next.data : null
  } else {
    project.value = null
    errorMessage.value = result.error.message
  }

  isLoading.value = false
}

watch(slug, (value) => void load(value), { immediate: true })

// Switching language refreshes the localised title/description.
watch(locale, () => {
  if (project.value) setHead(project.value)
})

/** Thin reading-progress bar pinned under the navbar. */
const article = ref<HTMLElement | null>(null)

useGsap(article, ({ gsap, self }) => {
  const bar = self.selector?.('.reading-progress')
  if (!bar?.length) return

  gsap.fromTo(
    bar,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      transformOrigin: 'left center',
      scrollTrigger: { trigger: article.value, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
    },
  )
})

/** Pictures with their captions. The caption also serves as the alt text. */
const pictures = computed(() =>
  (project.value?.gallery ?? []).map((image, index) => ({
    src: image.src,
    caption: content.value?.captions?.[index] ?? image.alt,
  })),
)

const links = computed(() => {
  const current = project.value
  if (!current) return []

  return [
    current.liveUrl
      ? { label: t('project.liveWebsite'), url: current.liveUrl, icon: 'external-link' }
      : null,
    current.repoUrl ? { label: t('project.github'), url: current.repoUrl, icon: 'github' } : null,
    current.figmaUrl ? { label: t('project.figma'), url: current.figmaUrl, icon: 'figma' } : null,
  ].filter((link) => link !== null)
})
</script>

<template>
  <div class="pt-28">
    <!-- Loading -->
    <div v-if="isLoading" class="container-page py-24">
      <div class="h-10 w-2/3 animate-pulse rounded-lg bg-surface" />
      <div class="mt-6 h-[42vh] animate-pulse rounded-2xl bg-surface" />
    </div>

    <!-- Not found (spec 52) -->
    <div
      v-else-if="!project"
      class="container-page flex min-h-[50vh] flex-col justify-center py-24"
    >
      <p class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
        {{ t('project.notFoundEyebrow') }}
      </p>
      <h1 class="text-h2 mt-4 font-semibold text-ink">{{ t('project.notFoundTitle') }}</h1>
      <div class="mt-8">
        <BaseButton to="/work" variant="secondary" icon-left="arrow-left">
          {{ t('project.backToWork') }}
        </BaseButton>
      </div>
    </div>

    <article v-else ref="article">
      <!-- Reading progress -->
      <div class="fixed inset-x-0 top-18 z-30 h-px bg-transparent" aria-hidden="true">
        <div class="reading-progress h-full w-full origin-left bg-accent" />
      </div>

      <!-- Header -->
      <header class="container-page pt-8 pb-14">
        <RouterLink
          to="/work"
          class="mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-ink"
        >
          <AppIcon name="arrow-left" :size="16" />
          {{ t('project.allWorkLink') }}
        </RouterLink>

        <div class="flex flex-wrap items-center gap-3">
          <BaseBadge tone="accent" size="sm">
            {{ t(`project.category.${project.category}`) }}
          </BaseBadge>
          <BaseBadge tone="neutral" size="sm">{{ project.year }}</BaseBadge>
          <BaseBadge v-if="project.concept" tone="warning" size="sm">
            {{ t('project.concept') }}
          </BaseBadge>
        </div>

        <h1 class="text-display mt-6 font-semibold text-balance text-ink">{{ project.name }}</h1>

        <p class="text-lead mt-6 max-w-2xl text-pretty text-muted">
          {{ project.hasCaseStudy ? content?.statement : content?.summary }}
        </p>

        <p v-if="project.concept" class="mt-4 max-w-2xl text-sm text-faint">
          {{ t('project.conceptNote') }}
        </p>

        <div v-if="links.length > 0" class="mt-9 flex flex-wrap gap-3">
          <BaseButton
            v-for="link in links"
            :key="link.label"
            :href="link.url"
            variant="secondary"
            :icon-left="link.icon"
            arrow="diagonal"
          >
            {{ link.label }}
          </BaseButton>
        </div>
      </header>

      <!-- Hero visual -->
      <div class="container-page">
        <div class="aspect-[16/9] overflow-hidden rounded-2xl border border-line">
          <ProjectCover
            :image="project.cover"
            :seed="project.id"
            eager
            sizes="(width < 1344px) 96vw, 1280px"
          />
        </div>
      </div>

      <!-- Body -->
      <div class="container-page py-(--spacing-section)">
        <div class="grid gap-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
          <div class="flex flex-col gap-14">
            <template v-if="project.hasCaseStudy">
              <ScrollReveal>
                <h2 class="text-h3 font-semibold text-ink">{{ t('project.overview') }}</h2>
                <p class="text-lead mt-4 text-pretty text-muted">{{ content?.overview }}</p>
              </ScrollReveal>

              <ScrollReveal>
                <h2 class="text-h3 font-semibold text-ink">{{ t('project.problem') }}</h2>
                <p class="text-lead mt-4 text-pretty text-muted">{{ content?.problem }}</p>
              </ScrollReveal>

              <ScrollReveal>
                <h2 class="text-h3 font-semibold text-ink">{{ t('project.solution') }}</h2>
                <p class="text-lead mt-4 text-pretty text-muted">{{ content?.solution }}</p>
              </ScrollReveal>
            </template>

            <p v-else class="text-muted">{{ t('project.noCaseStudy') }}</p>
          </div>

          <!-- Sidebar -->
          <aside class="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
            <div v-if="project.hasCaseStudy">
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('project.role') }}
              </h2>
              <p class="mt-3 text-sm leading-relaxed text-muted">{{ content?.role }}</p>
            </div>

            <div>
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('project.technologies') }}
              </h2>
              <ul class="mt-3 flex flex-wrap gap-1.5">
                <li v-for="tech in project.technologies" :key="tech">
                  <TechnologyBadge :name="tech" />
                </li>
              </ul>
            </div>

            <div v-if="(content?.results?.length ?? 0) > 0">
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('project.outcome') }}
              </h2>
              <dl class="mt-3 flex flex-col gap-3">
                <div
                  v-for="result in content?.results ?? []"
                  :key="result.label"
                  class="flex items-baseline justify-between gap-4 border-b border-line pb-3"
                >
                  <dt class="text-sm text-faint">{{ result.label }}</dt>
                  <dd class="text-sm font-medium text-ink">{{ result.value }}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>

      <!-- Pictures: the first takes the whole row, the rest go in pairs -->
      <section
        v-if="pictures.length > 0"
        class="container-page pb-(--spacing-section)"
        aria-labelledby="gallery-heading"
      >
        <h2 id="gallery-heading" class="text-h3 font-semibold text-ink">
          {{ t('project.gallery') }}
        </h2>
        <div class="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2">
          <ScrollReveal
            v-for="picture in pictures"
            :key="picture.src"
            class="md:first:col-span-2 md:last:even:col-span-2"
          >
            <figure>
              <img
                :src="picture.src"
                :alt="picture.caption"
                width="1800"
                height="1125"
                loading="lazy"
                decoding="async"
                class="aspect-[16/10] w-full rounded-2xl border border-line object-cover"
              />
              <figcaption class="mt-4 max-w-2xl text-sm text-muted">
                {{ picture.caption }}
              </figcaption>
            </figure>
          </ScrollReveal>
        </div>
      </section>

      <!-- How it was made -->
      <div
        v-if="project.hasCaseStudy"
        class="container-page grid gap-x-20 gap-y-14 pb-(--spacing-section) lg:grid-cols-2"
      >
        <ScrollReveal>
          <h2 class="text-h3 font-semibold text-ink">{{ t('project.process') }}</h2>
          <ol class="mt-6 flex flex-col gap-5">
            <li
              v-for="(step, index) in content?.process ?? []"
              :key="index"
              class="flex gap-5 border-l border-line pl-5"
            >
              <span class="font-mono text-sm text-accent">
                {{ String(index + 1).padStart(2, '0') }}
              </span>
              <p class="text-muted">{{ step }}</p>
            </li>
          </ol>
        </ScrollReveal>

        <ScrollReveal>
          <h2 class="text-h3 font-semibold text-ink">{{ t('project.challenges') }}</h2>
          <ul class="mt-6 flex flex-col gap-4">
            <li
              v-for="(challenge, index) in content?.challenges ?? []"
              :key="index"
              class="flex gap-4"
            >
              <AppIcon name="circle-alert" :size="18" class="mt-0.5 shrink-0 text-warning" />
              <p class="text-muted">{{ challenge }}</p>
            </li>
          </ul>
        </ScrollReveal>

        <ScrollReveal>
          <h2 class="text-h3 font-semibold text-ink">{{ t('project.features') }}</h2>
          <ul class="mt-6 flex flex-col gap-4">
            <li v-for="feature in content?.features ?? []" :key="feature" class="flex gap-3">
              <AppIcon name="check" :size="18" class="mt-0.5 shrink-0 text-positive" />
              <p class="text-muted">{{ feature }}</p>
            </li>
          </ul>
        </ScrollReveal>

        <ScrollReveal v-if="content?.architecture">
          <h2 class="text-h3 font-semibold text-ink">{{ t('project.architecture') }}</h2>
          <p
            class="mt-4 rounded-xl border border-line bg-surface p-6 font-mono text-sm leading-relaxed text-muted"
          >
            {{ content.architecture }}
          </p>
        </ScrollReveal>
      </div>

      <!-- Next project (spec 19) -->
      <div v-if="nextProject" class="border-t border-line">
        <RouterLink
          :to="`/work/${nextProject.slug}`"
          class="group block py-16 transition-colors duration-300 hover:bg-base"
          :data-cursor="t('common.cursorNext')"
        >
          <div class="container-page flex flex-wrap items-end justify-between gap-6">
            <div>
              <p class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('project.nextProject') }}
              </p>
              <p class="text-h2 mt-3 font-semibold text-ink">{{ nextProject.name }}</p>
            </div>

            <span
              class="text-muted transition-all duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1 group-hover:text-accent"
            >
              <AppIcon name="arrow-right" :size="34" />
            </span>
          </div>
        </RouterLink>
      </div>
    </article>
  </div>
</template>
