<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import type { Certificate } from '@shared/types'
import { formatCertificateDate } from '@entities/certificate'
import { useContentStore } from '@entities/content'
import { AppIcon, BaseButton, SectionHeading } from '@shared/ui'
import { useSaving } from '@shared/lib/useSaving'
import CertificateForm from './CertificateForm.vue'
import ContentRow from './ContentRow.vue'
import RemoveDialog from './RemoveDialog.vue'

const { t, locale } = useI18n()
const content = useContentStore()
const { added, builtIn } = storeToRefs(content)
const { attempt, must } = useSaving()

onMounted(() => {
  void content.load()
})

const isFormOpen = ref(false)
const edited = ref<Certificate | null>(null)
const removed = ref<Certificate | null>(null)
const busyId = ref('')

const openForm = (certificate: Certificate | null): void => {
  edited.value = certificate
  isFormOpen.value = true
}

const toggle = async ({ id }: Certificate): Promise<void> => {
  const isHidden = content.isHidden('certificates', id)
  busyId.value = id
  await attempt(
    async () => void must(await content.setHidden('certificates', id, !isHidden)),
    t('admin.content.saved'),
  )
  busyId.value = ''
}

const detailsOf = ({ issuer, date }: Certificate): string =>
  `${issuer}, ${formatCertificateDate(date, locale.value)}`
</script>

<template>
  <div>
    <SectionHeading
      :eyebrow="t('admin.eyebrow')"
      :title="t('admin.certificates.title')"
      :subtitle="t('admin.certificates.subtitle')"
    />

    <BaseButton class="mt-8" icon-left="plus" @click="openForm(null)">
      {{ t('admin.certificates.add') }}
    </BaseButton>

    <ul class="mt-10 flex flex-col gap-3">
      <ContentRow
        v-for="certificate in added.certificates"
        :key="certificate.id"
        :title="certificate.title"
        :details="detailsOf(certificate)"
        :is-built-in="false"
        @edit="openForm(certificate)"
        @remove="removed = certificate"
      >
        <template #picture>
          <img
            v-if="certificate.image"
            :src="certificate.image"
            alt=""
            class="h-full w-full object-cover"
          />
          <AppIcon v-else name="image" :size="18" />
        </template>
      </ContentRow>

      <ContentRow
        v-for="certificate in builtIn.certificates"
        :key="certificate.id"
        :title="certificate.title"
        :details="detailsOf(certificate)"
        is-built-in
        :is-hidden="content.isHidden('certificates', certificate.id)"
        :is-busy="busyId === certificate.id"
        @toggle="toggle(certificate)"
      >
        <template #picture>
          <img
            v-if="certificate.image"
            :src="certificate.image"
            alt=""
            class="h-full w-full object-cover"
          />
          <AppIcon v-else name="image" :size="18" />
        </template>
      </ContentRow>
    </ul>

    <CertificateForm v-model:open="isFormOpen" :entry="edited" />
    <RemoveDialog v-model:entry="removed" :remove="(id) => content.remove('certificates', id)" />
  </div>
</template>
