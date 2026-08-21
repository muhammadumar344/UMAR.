<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { profile } from '@data/profile'
import { useLocalizedList } from '@shared/lib'
import { useGsap } from '@shared/lib/useGsap'
import { ScrollReveal } from '@shared/ui'

const { t } = useI18n()
const localizedList = useLocalizedList()

/** The timeline rule draws itself left-to-right as the section is scrolled. */
const timeline = ref<HTMLElement | null>(null)

useGsap(timeline, ({ gsap, self }) => {
  const rules = self.selector?.('.timeline-rule')
  if (!rules?.length) return

  gsap.fromTo(
    rules,
    { scaleX: 0, transformOrigin: 'left center' },
    {
      scaleX: 1,
      duration: 0.8,
      ease: 'power2.out',
      stagger: 0.12,
      scrollTrigger: { trigger: timeline.value, start: 'top 80%', once: true },
    },
  )
})
</script>

<template>
  <section class="py-(--spacing-section)" aria-labelledby="about-heading">
    <div class="container-page">
      <!-- Editorial split: statement left, detail right (spec 15) -->
      <div class="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <ScrollReveal>
          <p class="mb-6 font-mono text-xs tracking-[0.2em] text-faint uppercase">
            {{ t('about.eyebrow') }}
          </p>

          <h2 id="about-heading" class="text-h2 max-w-xl font-semibold text-balance text-ink">
            {{ t('about.statement') }}
          </h2>
        </ScrollReveal>

        <ScrollReveal :delay="120">
          <div class="flex flex-col gap-6">
            <p
              v-for="(paragraph, index) in localizedList('about.paragraphs')"
              :key="index"
              class="text-lead text-pretty text-muted"
            >
              {{ paragraph }}
            </p>
          </div>
        </ScrollReveal>
      </div>

      <!-- Timeline -->
      <div ref="timeline" class="mt-24 border-t border-line pt-14">
        <ol class="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          <ScrollReveal
            v-for="(entry, index) in profile.timeline"
            :key="entry.year"
            as="li"
            :delay="index * 90"
            :distance="22"
            class="relative"
          >
            <div class="mb-5 flex items-center gap-3">
              <span class="h-2 w-2 shrink-0 rounded-full bg-accent" />
              <span class="timeline-rule h-px flex-1 bg-line" />
            </div>

            <p class="font-mono text-sm text-accent">{{ entry.year }}</p>
            <h3 class="mt-2 font-semibold text-ink">
              {{ t(`about.timeline.${entry.year}.title`) }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              {{ t(`about.timeline.${entry.year}.description`) }}
            </p>
          </ScrollReveal>
        </ol>
      </div>
    </div>
  </section>
</template>
