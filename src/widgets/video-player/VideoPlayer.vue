<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useContentStore } from '@entities/content'
import { VideoCover, videoRoute } from '@entities/video'
import { useFocusTrap } from '@shared/lib/useFocusTrap'
import { useReducedMotion } from '@shared/lib/useReducedMotion'
import { useScrollLock } from '@shared/lib/useScrollLock'
import { parseVideoLink, type VideoProvider } from '@shared/lib/video-link.ts'
import { formatLength, neighbours } from '@shared/lib/video-groups.ts'
import { AppIcon, BaseButton } from '@shared/ui'

/**
 * Plays the video named in the address (`?v=<id>`) on top of the page, with the
 * other videos beside it. When a part of a series ends, the next one starts.
 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { videoGroups, isLoaded } = storeToRefs(useContentStore())

const id = computed(() => (typeof route.query['v'] === 'string' ? route.query['v'] : ''))

const place = computed(() => neighbours(videoGroups.value, id.value))
const video = computed(() => place.value?.video)
const link = computed(() => (video.value ? parseVideoLink(video.value.link) : null))
const list = computed(() => videoGroups.value.flatMap((group) => group.videos))

// Set after mounting: the scroll lock and the focus trap wait for a change.
const isOpen = ref(false)
onMounted(() => {
  isOpen.value = id.value !== ''
})

const hasFailed = ref(false)
watch(id, (next) => {
  hasFailed.value = false
  isOpen.value = next !== ''
})

const panel = ref<HTMLElement | null>(null)
const titleId = useId()
useFocusTrap(panel, isOpen)
useScrollLock(isOpen)

const prefersReducedMotion = useReducedMotion()
const transitionName = computed(() => (prefersReducedMotion.value ? 'player-instant' : 'player'))

/** Posts of these sites come with a frame of their own around the video. */
const isPost = computed(() => ['instagram', 'telegram'].includes(link.value?.provider ?? ''))
/** An upright video leaves room beside it, a wide one only below. */
const isBeside = computed(() => isPost.value || (video.value?.shape ?? 'tall') === 'tall')

const SITES: Partial<Record<VideoProvider, string>> = {
  youtube: 'YouTube',
  vimeo: 'Vimeo',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  telegram: 'Telegram',
}
const site = computed(() => (link.value ? SITES[link.value.provider] : undefined))

const close = (): void => {
  const query = { ...route.query }
  delete query['v']
  const page = router.resolve({ path: route.path, query }).fullPath

  // Opened from this page: going back closes it and leaves no trace in the history.
  const before = (window.history.state as { back?: string | null } | null)?.back
  if (before === page) router.back()
  else void router.replace(page)
}

const goOn = (): void => {
  const next = place.value?.next
  if (next) void router.replace(videoRoute(next.id))
}

/** Keeps the playing video in sight when the list is longer than its box. */
const listBox = ref<HTMLElement | null>(null)
watch([id, isOpen], async () => {
  await nextTick()
  const box = listBox.value
  const row = box?.querySelector<HTMLElement>('[aria-current]')
  if (!box || !row || box.scrollHeight <= box.clientHeight) return
  box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2
})
</script>

<template>
  <Teleport to="body">
    <Transition :name="transitionName">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @keydown.esc="close"
      >
        <div
          class="absolute inset-0 bg-black/75 backdrop-blur-sm"
          aria-hidden="true"
          @click="close"
        />

        <div
          ref="panel"
          tabindex="-1"
          class="panel relative z-10 bg-surface shadow-2xl outline-none sm:rounded-2xl sm:border sm:border-line"
          :class="{ 'panel--beside': isBeside }"
        >
          <header class="head flex items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="truncate font-mono text-[11px] tracking-[0.14em] text-faint uppercase">
                {{ video?.series || t('videos.eyebrow') }}
              </p>
              <h2 :id="titleId" class="truncate text-lg font-semibold text-ink md:text-xl">
                {{ video?.title ?? t('nav.videos') }}
              </h2>
            </div>

            <button
              type="button"
              class="-mr-2 shrink-0 rounded-lg p-2.5 text-muted transition-colors duration-200 hover:bg-white/5 hover:text-ink"
              :aria-label="t('a11y.closeDialog')"
              @click="close"
            >
              <AppIcon name="x" :size="20" />
            </button>
          </header>

          <div class="stage" :class="`stage--${isPost ? 'post' : (video?.shape ?? 'tall')}`">
            <p v-if="!video || !link || hasFailed" class="message" role="status">
              <template v-if="hasFailed">{{ t('videos.failed') }}</template>
              <template v-else-if="isLoaded">{{ t('videos.missing') }}</template>
              <template v-else>{{ t('common.loading') }}</template>
            </p>

            <video
              v-else-if="link.provider === 'file'"
              :key="video.id"
              :src="link.url"
              :poster="video.poster || undefined"
              controls
              autoplay
              playsinline
              preload="auto"
              @ended="goOn"
              @error="hasFailed = true"
            />

            <iframe
              v-else
              :key="`frame-${video.id}`"
              :src="link.embedUrl"
              :title="video.title"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            />
          </div>

          <div class="info">
            <div v-if="video" class="flex flex-col items-start gap-3">
              <p v-if="video.note" class="text-sm leading-relaxed text-pretty text-muted">
                {{ video.note }}
              </p>
              <p class="text-xs text-faint">{{ t('videos.madeWith') }}, {{ video.year }}</p>
              <BaseButton
                v-if="site && link"
                :href="link.url"
                variant="secondary"
                size="sm"
                arrow="diagonal"
              >
                {{ t('videos.openThere', { site }) }}
              </BaseButton>
            </div>

            <ul v-if="list.length > 1" ref="listBox" class="list" :aria-label="t('videos.all')">
              <li v-for="entry in list" :key="entry.id">
                <RouterLink
                  :to="videoRoute(entry.id)"
                  replace
                  class="group flex items-center gap-4 rounded-xl border p-2 transition-all duration-200"
                  :class="
                    entry.id === id
                      ? 'border-accent/40 bg-accent/10'
                      : 'border-transparent hover:border-line hover:bg-white/[0.03]'
                  "
                  :aria-current="entry.id === id ? 'true' : undefined"
                >
                  <span class="h-18 w-14 shrink-0 overflow-hidden rounded-lg">
                    <VideoCover :video="entry" sizes="56px" plain />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span
                      class="block truncate text-sm font-medium"
                      :class="entry.id === id ? 'text-accent' : 'text-ink'"
                    >
                      {{ entry.title }}
                    </span>
                    <span v-if="entry.series" class="mt-0.5 block truncate text-xs text-muted">
                      {{ entry.series }}
                    </span>
                  </span>
                  <span v-if="entry.seconds" class="pr-2 font-mono text-xs text-faint">
                    {{ formatLength(entry.seconds) }}
                  </span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* On a phone the player fills the screen and scrolls as one page. */
.panel {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.head {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 4rem;
  padding-inline: 1.25rem;
  background: var(--color-surface);
}

.stage {
  display: grid;
  place-items: center;
  width: 100%;
  overflow: hidden;
  background: #000;
}

/* A little of the list stays in sight below the video. */
.stage--tall,
.stage--post {
  height: min(177.78vw, 100svh - 4rem - 5.5rem);
}

.stage--wide {
  aspect-ratio: 16 / 9;
}

.stage--square {
  aspect-ratio: 1;
}

.stage video,
.stage iframe {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  border: 0;
  outline: none;
}

.stage--post iframe {
  background: #fff;
}

.message {
  max-width: 34ch;
  padding: 1.5rem;
  color: var(--color-muted);
  text-align: center;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.25rem;
}

.list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-inline: -0.5rem;
}

@media (width >= 640px) {
  .panel {
    width: min(100%, 60rem);
    height: auto;
    max-height: 100%;
  }
}

/* From a tablet up, an upright video has the words and the list beside it. */
@media (width >= 768px) {
  .panel--beside {
    --beside: 21.5rem;

    display: grid;
    grid-template: 'stage head' 4.75rem 'stage info' minmax(0, 1fr) / auto var(--beside);
    width: auto;
    overflow: hidden;
  }

  .panel--beside .head {
    position: static;
    grid-area: head;
    height: auto;
    padding-inline: 1.5rem;
  }

  .panel--beside .stage {
    grid-area: stage;
    width: min((100dvh - 3rem) * 9 / 16, 100vw - 3rem - var(--beside), 30rem);
    height: auto;
    aspect-ratio: 9 / 16;
  }

  .panel--beside .stage--post {
    width: min(100vw - 3rem - var(--beside), 26rem);
    height: min(100dvh - 3rem, 46rem);
    aspect-ratio: auto;
  }

  .panel--beside .info {
    grid-area: info;
    min-height: 0;
    padding: 0.25rem 1.5rem 1.5rem;
  }

  .panel--beside .list {
    min-height: 0;
    overflow-y: auto;
  }
}

.player-enter-active,
.player-leave-active {
  transition: opacity 220ms var(--ease-out-soft);
}

.player-enter-active > .panel,
.player-leave-active > .panel {
  transition:
    opacity 220ms var(--ease-out-soft),
    transform 260ms var(--ease-out-soft);
}

.player-enter-from,
.player-leave-to {
  opacity: 0;
}

.player-enter-from > .panel,
.player-leave-to > .panel {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

.player-instant-enter-active,
.player-instant-leave-active {
  transition: opacity 1ms linear;
}

.player-instant-enter-from,
.player-instant-leave-to {
  opacity: 0;
}
</style>
