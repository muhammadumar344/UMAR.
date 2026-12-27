<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import type { Video } from '@shared/types'
import { useContentStore } from '@entities/content'
import { parseVideoLink, type VideoShape } from '@shared/lib/video-link.ts'
import { BaseButton, BaseInput, BaseModal, BaseTextarea } from '@shared/ui'
import { findSharpest, packFrame, packPicture } from '../lib/pictures'
import { useFileUrl } from '../lib/useFileUrl'
import { useSaving } from '@shared/lib/useSaving'
import FilePick from './FilePick.vue'

/**
 * Adds a video to the site, or changes one that was added here. The video is a
 * file, which is made lighter in this browser and uploaded, or a link to a site
 * that plays it.
 */
interface Props {
  entry: Video | null
}

const props = defineProps<Props>()

const isOpen = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const content = useContentStore()
const { videoGroups } = storeToRefs(content)
const { attempt, must, refuse, upload } = useSaving()

const { file: film, url: filmUrl } = useFileUrl()
const { file: picture, url: pictureUrl } = useFileUrl()

const draft = reactive({ link: '', title: '', series: '', note: '', year: '' })
const errors = reactive({ source: '', link: '', title: '' })

const isUploaded = (link: string): boolean => link.startsWith('/')

watch(isOpen, (open) => {
  film.value = null
  picture.value = null
  if (!open) return

  const { entry } = props
  Object.assign(errors, { source: '', link: '', title: '' })
  Object.assign(draft, {
    link: entry && !isUploaded(entry.link) ? entry.link : '',
    title: entry?.title ?? '',
    series: entry?.series ?? '',
    note: entry?.note ?? '',
    year: String(entry?.year ?? new Date().getFullYear()),
  })
})

// A mistake is no longer shown once the field is being corrected.
watch(
  () => draft.title,
  () => (errors.title = ''),
)
watch(
  () => draft.link,
  () => Object.assign(errors, { link: '', source: '' }),
)

const series = computed(() =>
  videoGroups.value.filter(({ isSeries }) => isSeries).map(({ title }) => title),
)

// --- where the video comes from -------------------------------------------------

/** The file uploaded earlier. It stays until another file or a link replaces it. */
const kept = computed(() =>
  props.entry && isUploaded(props.entry.link) && !film.value && !draft.link.trim()
    ? props.entry
    : null,
)

const linked = computed(() => (film.value ? null : parseVideoLink(draft.link)))

/** The still picture there is, when no film is open. */
const still = computed(() => {
  if (pictureUrl.value) return pictureUrl.value
  const old = props.entry
  const isSame = old !== null && (kept.value !== null || linked.value?.url === old.link)
  return (isSame ? old.poster : '') || (linked.value?.poster ?? '')
})

const pickFilm = (file: File): void => {
  errors.source = ''
  film.value = file
}

const pickPicture = async (file: File): Promise<void> => {
  try {
    picture.value = await packPicture(file)
    errors.source = ''
  } catch {
    errors.source = t('admin.content.errors.picture')
  }
}

// --- the moment that becomes the cover -------------------------------------------

const player = ref<HTMLVideoElement | null>(null)
const length = ref(0)
const moment = ref(0)

const showFilm = (): void => {
  const seconds = player.value?.duration ?? 0
  length.value = Number.isFinite(seconds) ? seconds : 0
  moment.value = Math.min(1, length.value / 2)
}

const rejectFilm = (): void => {
  film.value = null
  errors.source = t('admin.videos.errors.unreadable')
}

watch(moment, (seconds) => {
  if (player.value) player.value.currentTime = seconds
})

const shapeOf = (width: number, height: number): VideoShape => {
  const ratio = width / height
  return ratio > 1.15 ? 'wide' : ratio < 0.87 ? 'tall' : 'square'
}

// --- saving ------------------------------------------------------------------------

const stage = ref<{ name: 'shrink' | 'upload' | 'save'; percent: number } | null>(null)

const enter = (name: 'shrink' | 'upload' | 'save', share = 0): void => {
  stage.value = { name, percent: Math.round(share * 100) }
}

/** While a video is on its way, the form stays open. */
const isShown = computed({
  get: () => isOpen.value,
  set: (open) => {
    if (open || !stage.value) isOpen.value = open
  },
})

type Media = Pick<Video, 'link' | 'poster'> & Partial<Pick<Video, 'preview' | 'seconds' | 'shape'>>

/** Films every browser can play, should this one not manage to make one lighter. */
const PLAYABLE = ['video/mp4', 'video/webm', 'video/quicktime']

const sendFilm = async (file: Blob): Promise<Media> => {
  const screen = player.value
  if (!screen?.videoWidth) return refuse(t('admin.videos.errors.unreadable'))

  enter('shrink')
  const cover = await packFrame(screen)
  const { cutTaste, shrinkFilm } = await import('../lib/films')
  const light = await shrinkFilm(file, (share) => enter('shrink', share)).catch(() => null)
  if (!light && !PLAYABLE.includes(file.type)) refuse(t('admin.videos.errors.unreadable'))
  const taste = await cutTaste(file, moment.value).catch(() => null)

  enter('upload')
  const poster = await upload(cover)
  const preview = taste ? await upload(taste) : ''

  return {
    link: await upload(light ?? file, (share) => enter('upload', share)),
    poster,
    preview,
    shape: shapeOf(screen.videoWidth, screen.videoHeight),
    seconds: length.value,
  }
}

const sendLink = async (): Promise<Media> => ({
  link: draft.link,
  poster: picture.value ? await upload(picture.value) : await findSharpest(still.value),
})

const validate = (): boolean => {
  const hasLink = !film.value && draft.link.trim() !== ''
  errors.title = draft.title.trim() ? '' : t('admin.videos.errors.title')
  errors.link = hasLink && !linked.value ? t('admin.videos.errors.link') : ''
  errors.source =
    film.value || hasLink || kept.value ? '' : errors.source || t('admin.videos.errors.source')

  return !errors.title && !errors.link && !errors.source
}

const submit = async (): Promise<void> => {
  if (stage.value || !validate()) return
  const { entry } = props

  const isDone = await attempt(
    async () => {
      const media = kept.value ?? (film.value ? await sendFilm(film.value) : await sendLink())

      enter('save')
      must(
        await content.save('videos', {
          ...media,
          ...draft,
          link: media.link,
          ...(entry && { id: entry.id, createdAt: entry.createdAt }),
        }),
      )
    },
    entry ? t('admin.content.saved') : t('admin.content.published'),
  )

  stage.value = null
  if (isDone) isOpen.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="isShown"
    :title="entry ? t('admin.videos.edit') : t('admin.videos.add')"
    size="lg"
    :close-on-backdrop="false"
  >
    <form
      class="grid gap-6 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex flex-col gap-4">
        <template v-if="filmUrl">
          <video
            ref="player"
            :src="filmUrl"
            muted
            playsinline
            preload="auto"
            class="max-h-[23rem] w-full rounded-xl bg-black"
            @loadedmetadata="showFilm"
            @error="rejectFilm"
          />
          <label v-if="length > 0" class="flex flex-col gap-2">
            <span class="text-sm font-medium text-ink">{{ t('admin.videos.cover') }}</span>
            <input
              v-model.number="moment"
              type="range"
              min="0"
              :max="length"
              step="0.1"
              class="w-full accent-[var(--color-accent)]"
            />
            <span class="text-xs text-faint">{{ t('admin.videos.coverHint') }}</span>
          </label>
        </template>

        <img
          v-else-if="still"
          :src="still"
          alt=""
          class="max-h-[23rem] w-full rounded-xl bg-base object-contain"
        />

        <FilePick
          v-if="linked && !filmUrl"
          class="flex-1"
          :label="t('admin.videos.coverPick')"
          :hint="t('admin.videos.coverPickHint')"
          accept="image/*"
          icon="image"
          :compact="still !== ''"
          :error="errors.source"
          @pick="pickPicture"
        />
        <FilePick
          v-else
          :class="!filmUrl && !still && 'flex-1'"
          :label="filmUrl || kept ? t('admin.videos.change') : t('admin.videos.pick')"
          :hint="t('admin.videos.pickHint')"
          accept="video/*,.mp4,.m4v,.mov,.webm"
          icon="upload"
          :compact="filmUrl !== '' || kept !== null"
          :error="errors.source"
          @pick="pickFilm"
        />
      </div>

      <div class="flex flex-col gap-5">
        <BaseInput
          v-if="!filmUrl"
          v-model="draft.link"
          type="url"
          :label="t('admin.videos.link')"
          :hint="t('admin.videos.linkHint')"
          :error="errors.link"
          autocomplete="off"
        />

        <BaseInput
          v-model="draft.title"
          :label="t('admin.videos.name')"
          :placeholder="t('admin.videos.namePlaceholder')"
          :error="errors.title"
          required
          autocomplete="off"
        />

        <div class="flex flex-col gap-2">
          <BaseInput
            v-model="draft.series"
            :label="t('admin.videos.series')"
            :placeholder="t('admin.videos.seriesPlaceholder')"
            :hint="t('admin.videos.seriesHint')"
            autocomplete="off"
          />
          <div v-if="series.length > 0" class="flex flex-wrap gap-2">
            <button
              v-for="name in series"
              :key="name"
              type="button"
              class="rounded-full border px-3 py-1 text-xs transition-all duration-200"
              :class="
                draft.series === name
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-line text-muted hover:border-line-strong hover:text-ink'
              "
              :aria-pressed="draft.series === name"
              @click="draft.series = draft.series === name ? '' : name"
            >
              {{ name }}
            </button>
          </div>
        </div>

        <BaseTextarea
          v-model="draft.note"
          :label="t('admin.videos.note')"
          :placeholder="t('admin.videos.notePlaceholder')"
          :rows="3"
          :maxlength="600"
        />

        <BaseInput v-model="draft.year" class="max-w-32" :label="t('admin.videos.year')" />
      </div>

      <!-- Lets Enter save from any field: the visible button is outside the form. -->
      <button type="submit" class="hidden" tabindex="-1" aria-hidden="true" />
    </form>

    <template #footer>
      <div v-if="stage" class="flex flex-col gap-3">
        <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm">
          <span class="text-ink">
            {{ t(`admin.videos.stage.${stage.name}`, { percent: stage.percent }) }}
          </span>
          <span class="text-xs text-faint">{{ t('admin.videos.keepOpen') }}</span>
        </div>
        <div
          class="h-1 overflow-hidden rounded-full bg-elevated"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="stage.percent"
          :aria-label="t(`admin.videos.stage.${stage.name}`, { percent: stage.percent })"
        >
          <div
            class="h-full rounded-full bg-accent transition-[width] duration-300"
            :style="{ width: `${stage.name === 'save' ? 100 : stage.percent}%` }"
          />
        </div>
      </div>

      <div v-else class="flex flex-wrap justify-end gap-3">
        <BaseButton variant="ghost" @click="isOpen = false">
          {{ t('admin.content.cancel') }}
        </BaseButton>
        <BaseButton arrow @click="submit">
          {{ entry ? t('admin.content.save') : t('admin.content.publish') }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
