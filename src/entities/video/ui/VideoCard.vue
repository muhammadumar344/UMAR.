<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { Video } from '@shared/types'
import { formatLength } from '@shared/lib/video-groups.ts'
import { videoRoute } from '../model/video-route'
import VideoCover from './VideoCover.vue'

interface Props {
  video: Video
  eager?: boolean
  /** Right under the h1 on /videos (so h2), under a section heading on the home page (so h3). */
  headingLevel?: 2 | 3
}

const props = withDefaults(defineProps<Props>(), { headingLevel: 2 })

const { t } = useI18n()

const fullTitle = computed(() =>
  props.video.series ? `${props.video.series}, ${props.video.title}` : props.video.title,
)

const coverShape = { tall: 'aspect-[9/16]', wide: 'aspect-video grow', square: 'aspect-square' }
</script>

<template>
  <RouterLink
    :to="videoRoute(video.id)"
    class="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-400 ease-[var(--ease-out-soft)] hover:-translate-y-1.5 hover:border-line-strong hover:shadow-[0_24px_60px_-32px_rgba(0,0,0,1)]"
    :data-cursor="t('common.cursorView')"
    :aria-label="t('a11y.playVideo', { title: fullTitle })"
  >
    <div class="relative overflow-hidden" :class="coverShape[video.shape]">
      <VideoCover
        :video="video"
        :eager="eager"
        :sizes="
          video.shape === 'wide'
            ? '(width < 640px) 92vw, 40vw'
            : '(width < 640px) 46vw, (width < 1024px) 31vw, (width < 1280px) 24vw, 240px'
        "
      />
    </div>

    <div class="p-4 sm:p-5">
      <p class="truncate font-mono text-[11px] tracking-[0.14em] text-faint uppercase">
        {{ video.series || video.year }}
      </p>

      <div class="mt-2 flex items-baseline justify-between gap-3">
        <component :is="`h${headingLevel}`" class="font-semibold text-ink sm:text-lg">
          {{ video.title }}
        </component>
        <span v-if="video.seconds" class="font-mono text-xs text-muted">
          {{ formatLength(video.seconds) }}
        </span>
      </div>

      <p
        v-if="video.note"
        class="mt-2 line-clamp-3 hidden text-sm leading-relaxed text-muted sm:[display:-webkit-box]"
      >
        {{ video.note }}
      </p>
    </div>
  </RouterLink>
</template>
