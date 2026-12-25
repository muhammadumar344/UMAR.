<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useContentStore } from '@entities/content'
import { VideoCard } from '@entities/video'
import { VideoPlayer } from '@widgets/video-player'
import { ScrollReveal, SectionHeading } from '@shared/ui'

/**
 * Videos Umar makes with AI. Laid out like the works page: chips on top, then
 * the cards. The parts of a series follow each other, the newest group first.
 */
const { t } = useI18n()
const content = useContentStore()
const { videoGroups, videos } = storeToRefs(content)

onMounted(() => {
  void content.load()
})

const ALL = 'all'
const OTHERS = 'others'

const active = ref(ALL)

/** Every series has a chip of its own, single videos share one. */
const filters = computed(() => {
  const series = videoGroups.value.filter((group) => group.isSeries)
  const others = videoGroups.value.length - series.length

  return [
    { key: ALL, label: t('videos.all'), count: videos.value.length },
    ...series.map(({ key, title, videos: parts }) => ({ key, label: title, count: parts.length })),
    ...(others > 0 ? [{ key: OTHERS, label: t('videos.others'), count: others }] : []),
  ]
})

const visible = computed(() =>
  videoGroups.value
    .filter(({ key, isSeries }) =>
      active.value === OTHERS ? !isSeries : active.value === ALL || key === active.value,
    )
    .flatMap((group) => group.videos),
)
</script>

<template>
  <section class="pt-32 pb-(--spacing-section)" aria-labelledby="videos-page-heading">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          id="videos-page-heading"
          :level="1"
          :eyebrow="t('videos.eyebrow')"
          :title="t('videos.title')"
          :subtitle="t('videos.subtitle')"
        />
      </ScrollReveal>

      <!-- With one group there is nothing to choose between. -->
      <ScrollReveal v-if="filters.length > 2" :delay="100">
        <div class="mt-10 flex flex-wrap gap-2" role="group" :aria-label="t('a11y.filterVideos')">
          <button
            v-for="filter in filters"
            :key="filter.key"
            type="button"
            class="rounded-full border px-4 py-2 text-sm transition-all duration-200"
            :class="
              active === filter.key
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-line text-muted hover:border-line-strong hover:text-ink'
            "
            :aria-pressed="active === filter.key"
            @click="active = filter.key"
          >
            {{ filter.label }}
            <span class="ml-1.5 text-xs opacity-60">{{ filter.count }}</span>
          </button>
        </div>
      </ScrollReveal>

      <p v-if="visible.length === 0" class="mt-16 text-muted">{{ t('videos.empty') }}</p>

      <div
        v-else
        class="mt-12 grid grid-flow-dense grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5"
      >
        <ScrollReveal
          v-for="(video, index) in visible"
          :key="video.id"
          :delay="(index % 5) * 70"
          :class="video.shape === 'wide' && 'col-span-2'"
        >
          <VideoCard :video="video" :eager="index < 5" />
        </ScrollReveal>
      </div>
    </div>

    <VideoPlayer />
  </section>
</template>
