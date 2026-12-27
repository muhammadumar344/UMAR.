<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useContentStore } from '@entities/content'
import { VideoCard } from '@entities/video'
import { fillRow } from '@shared/lib/video-groups.ts'
import { BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

/** One row of the AI videos on the home page. The rest are on /videos. */
const { t } = useI18n()
const content = useContentStore()
const { videoGroups } = storeToRefs(content)

onMounted(() => {
  void content.load()
})

/** Five places side by side on a computer, four on anything smaller. */
const cards = computed(() => {
  const all = videoGroups.value.flatMap((group) => group.videos)
  const [wide, narrow] = [fillRow(all, 5), fillRow(all, 4)]

  return all
    .filter((video) => wide.includes(video) || narrow.includes(video))
    .map((video) => ({
      video,
      place: [
        video.shape === 'wide' && 'col-span-2',
        !narrow.includes(video) && 'max-lg:hidden',
        !wide.includes(video) && 'lg:hidden',
      ],
    }))
})
</script>

<template>
  <section
    v-if="cards.length > 0"
    class="border-t border-line py-(--spacing-section)"
    aria-labelledby="videos-heading"
  >
    <div class="container-page">
      <ScrollReveal>
        <div class="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="videos-heading"
            :eyebrow="t('videos.eyebrow')"
            :title="t('videos.title')"
            :subtitle="t('videos.subtitle')"
          />

          <BaseButton to="/videos" variant="secondary" arrow class="shrink-0">{{
            t('videos.all')
          }}</BaseButton>
        </div>
      </ScrollReveal>

      <div class="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5 lg:gap-5">
        <ScrollReveal
          v-for="({ video, place }, index) in cards"
          :key="video.id"
          :delay="index * 70"
          :class="place"
        >
          <VideoCard :video="video" :heading-level="3" />
        </ScrollReveal>
      </div>
    </div>
  </section>
</template>
