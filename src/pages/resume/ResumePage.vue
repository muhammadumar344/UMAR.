<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import { CertificateCard } from '@entities/certificate'
import { useContentStore } from '@entities/content'
import { ProjectCover } from '@entities/project'
import { VideoCover, videoRoute } from '@entities/video'
import { ContactSection } from '@widgets/contact-section'
import {
  AppIcon,
  BaseBadge,
  BaseButton,
  ScrollReveal,
  SectionHeading,
  TechnologyBadge,
} from '@shared/ui'
import { profile } from '@data/profile'
import { projects } from '@data/projects'
import { resume, resumeFile } from '@data/resume'
import ResumeSection from './ui/ResumeSection.vue'

const { t, locale } = useI18n()
const content = useContentStore()
const { certificates, videoGroups } = storeToRefs(content)

onMounted(() => {
  void content.load()
})

const works = resume.works.flatMap((id) => projects.find((project) => project.id === id) ?? [])

/** The first upright videos: a taste, the rest are a press away. */
const videos = computed(() =>
  videoGroups.value
    .flatMap((group) => group.videos)
    .filter(({ shape, poster }) => shape === 'tall' && poster !== '')
    .slice(0, 5),
)

/** Those with a picture stand first and larger. */
const papers = computed(() => ({
  large: certificates.value.filter(({ image }) => image),
  small: certificates.value.filter(({ image }) => !image),
}))
</script>

<template>
  <div class="pt-32">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          :level="1"
          :eyebrow="t('resume.eyebrow')"
          :title="resume.name"
          :subtitle="t('resume.summary')"
        />

        <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4 pb-14 lg:pb-20">
          <BaseButton :href="resumeFile(locale)" icon-left="download" download>
            {{ t('resume.download') }}
          </BaseButton>

          <div class="flex gap-5">
            <a
              v-for="link in resume.links"
              :key="link.url"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 py-2 text-sm text-muted transition-colors duration-200 hover:text-ink"
            >
              <AppIcon :name="link.icon" :size="17" />
              {{ link.label }}
            </a>
          </div>

          <BaseBadge tone="positive" dot pulse>{{ t(`hero.${profile.availability}`) }}</BaseBadge>
        </div>
      </ScrollReveal>

      <ResumeSection id="works" :title="t('resume.sections.works')">
        <ul class="-my-4 divide-y divide-line">
          <li v-for="work in works" :key="work.id">
            <RouterLink
              :to="`/work/${work.slug}`"
              class="group grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-4 py-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-6"
              :data-cursor="t('common.cursorView')"
              :aria-label="t('a11y.viewCaseStudy', { name: work.name })"
            >
              <span
                class="block aspect-[16/10] overflow-hidden rounded-lg border border-line transition-colors duration-300 group-hover:border-line-strong"
              >
                <ProjectCover :image="work.cover" :seed="work.id" />
              </span>

              <span class="min-w-0">
                <span class="flex flex-wrap items-baseline gap-x-3">
                  <span class="text-lg font-semibold text-ink">{{ work.name }}</span>
                  <span class="font-mono text-xs text-accent">{{ work.year }}</span>
                </span>
                <span class="mt-1 block text-sm leading-relaxed text-pretty text-muted">
                  {{ t(`projects.${work.id}.summary`) }}
                </span>
              </span>

              <AppIcon
                name="arrow-up-right"
                :size="20"
                class="text-muted transition-all duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
              />
            </RouterLink>
          </li>
        </ul>
      </ResumeSection>

      <ResumeSection id="ai-videos" :title="t('resume.sections.videos')">
        <p class="max-w-2xl leading-relaxed text-pretty text-muted">{{ t('resume.videosText') }}</p>

        <ul v-if="videos.length > 0" class="mt-7 grid grid-cols-5 gap-2 sm:gap-4">
          <li v-for="video in videos" :key="video.id">
            <RouterLink
              :to="videoRoute(video.id)"
              class="group block aspect-[9/16] overflow-hidden rounded-lg border border-line transition-all duration-300 hover:-translate-y-1 hover:border-line-strong sm:rounded-xl"
              :data-cursor="t('common.cursorView')"
              :aria-label="
                t('a11y.playVideo', {
                  title: video.series ? `${video.series}, ${video.title}` : video.title,
                })
              "
            >
              <VideoCover :video="video" sizes="(width < 1024px) 18vw, 180px" plain />
            </RouterLink>
          </li>
        </ul>

        <BaseButton class="mt-7" to="/videos" variant="secondary" arrow>
          {{ t('videos.all') }}
        </BaseButton>
      </ResumeSection>

      <ResumeSection id="skills" :title="t('resume.sections.skills')">
        <dl class="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          <div v-for="{ key, items } in resume.skills" :key="key">
            <dt class="text-sm font-medium text-ink">{{ t(`resume.skills.${key}`) }}</dt>
            <dd class="mt-3 flex flex-wrap gap-1.5">
              <TechnologyBadge v-for="item in items" :key="item" :name="item" />
            </dd>
          </div>
        </dl>
      </ResumeSection>

      <ResumeSection id="certificates" :title="t('resume.sections.certificates')">
        <div class="grid gap-4 sm:grid-cols-2">
          <CertificateCard
            v-for="certificate in papers.large"
            :key="certificate.id"
            :certificate="certificate"
          />
          <!-- Those without a picture fill the place next to the last one, or a row of their own. -->
          <div
            v-if="papers.small.length > 0"
            class="grid gap-4"
            :class="papers.large.length % 2 === 0 && 'sm:col-span-2 sm:grid-cols-3'"
          >
            <CertificateCard
              v-for="certificate in papers.small"
              :key="certificate.id"
              :certificate="certificate"
            />
          </div>
        </div>
      </ResumeSection>

      <ResumeSection id="education" :title="t('resume.sections.education')">
        <p class="text-lg font-semibold text-ink">{{ t('resume.education.title') }}</p>
        <p class="mt-1 text-muted">{{ t('resume.education.text') }}</p>
      </ResumeSection>

      <ResumeSection id="languages" :title="t('resume.sections.languages')">
        <ul class="flex flex-wrap gap-x-12 gap-y-4">
          <li v-for="code in resume.languages" :key="code">
            <span class="block text-lg font-semibold text-ink">
              {{ t(`resume.speaks.${code}.name`) }}
            </span>
            <span class="mt-1 block text-muted">{{ t(`resume.speaks.${code}.level`) }}</span>
          </li>
        </ul>
      </ResumeSection>

      <ResumeSection id="achievement" :title="t('resume.sections.achievement')">
        <p class="max-w-2xl leading-relaxed text-muted">{{ t('resume.achievement') }}</p>
      </ResumeSection>
    </div>

    <ContactSection />
  </div>
</template>
