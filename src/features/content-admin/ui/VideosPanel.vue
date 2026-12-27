<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import type { Video } from '@shared/types'
import { useContentStore } from '@entities/content'
import { VideoCover } from '@entities/video'
import { formatLength } from '@shared/lib/video-groups.ts'
import { BaseButton, SectionHeading } from '@shared/ui'
import { useSaving } from '@shared/lib/useSaving'
import ContentRow from './ContentRow.vue'
import RemoveDialog from './RemoveDialog.vue'
import VideoForm from './VideoForm.vue'

const { t } = useI18n()
const content = useContentStore()
const { added, builtIn } = storeToRefs(content)
const { attempt, must } = useSaving()

onMounted(() => {
  void content.load()
})

const isFormOpen = ref(false)
const edited = ref<Video | null>(null)
const removed = ref<Video | null>(null)
const busyId = ref('')

const openForm = (video: Video | null): void => {
  edited.value = video
  isFormOpen.value = true
}

const toggle = async ({ id }: Video): Promise<void> => {
  busyId.value = id
  await attempt(
    async () => void must(await content.setHidden('videos', id, !content.isHidden('videos', id))),
    t('admin.content.saved'),
  )
  busyId.value = ''
}

const detailsOf = ({ series, year, seconds }: Video): string =>
  [series, year, seconds && formatLength(seconds)].filter(Boolean).join(', ')
</script>

<template>
  <div>
    <SectionHeading
      :eyebrow="t('admin.eyebrow')"
      :title="t('admin.videos.title')"
      :subtitle="t('admin.videos.subtitle')"
    />

    <BaseButton class="mt-8" icon-left="plus" @click="openForm(null)">
      {{ t('admin.videos.add') }}
    </BaseButton>

    <ul class="mt-10 flex flex-col gap-3">
      <ContentRow
        v-for="video in added.videos"
        :key="video.id"
        :title="video.title"
        :details="detailsOf(video)"
        :is-built-in="false"
        @edit="openForm(video)"
        @remove="removed = video"
      >
        <template #picture><VideoCover :video="video" sizes="64px" plain /></template>
      </ContentRow>

      <ContentRow
        v-for="video in builtIn.videos"
        :key="video.id"
        :title="video.title"
        :details="detailsOf(video)"
        is-built-in
        :is-hidden="content.isHidden('videos', video.id)"
        :is-busy="busyId === video.id"
        @toggle="toggle(video)"
      >
        <template #picture><VideoCover :video="video" sizes="64px" plain /></template>
      </ContentRow>
    </ul>

    <VideoForm v-model:open="isFormOpen" :entry="edited" />
    <RemoveDialog v-model:entry="removed" :remove="(id) => content.remove('videos', id)" />
  </div>
</template>
