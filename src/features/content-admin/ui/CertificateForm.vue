<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Certificate } from '@shared/types'
import { useContentStore } from '@entities/content'
import { cleanCertificate } from '@shared/lib/content-rules.ts'
import { BaseButton, BaseInput, BaseModal } from '@shared/ui'
import { packPicture } from '../lib/pictures'
import { useFileUrl } from '../lib/useFileUrl'
import { useSaving } from '@shared/lib/useSaving'
import FilePick from './FilePick.vue'

/** Adds a certificate to the resume, or changes one that was added here. */
interface Props {
  entry: Certificate | null
}

const props = defineProps<Props>()

const isOpen = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const content = useContentStore()
const { attempt, must, upload } = useSaving()

const { file: picture, url: pictureUrl } = useFileUrl()
const draft = reactive({ title: '', issuer: '', date: '', image: '', link: '' })
const errors = reactive({ title: '', issuer: '', date: '', image: '' })
const isBusy = ref(false)

watch(isOpen, (open) => {
  picture.value = null
  if (!open) return

  const { title = '', issuer = '', date = '', image = '', link = '' } = props.entry ?? {}
  Object.assign(draft, { title, issuer, date, image, link })
  Object.assign(errors, { title: '', issuer: '', date: '', image: '' })
})

/** What a certificate cannot do without. */
const required = ['title', 'issuer', 'date'] as const

// A mistake is no longer shown once the field is being corrected.
for (const field of required) {
  watch(
    () => draft[field],
    () => (errors[field] = ''),
  )
}

const shown = computed(() => pictureUrl.value || draft.image)

const pick = async (file: File): Promise<void> => {
  try {
    picture.value = await packPicture(file)
    errors.image = ''
  } catch {
    errors.image = t('admin.content.errors.picture')
  }
}

const removePicture = (): void => {
  picture.value = null
  draft.image = ''
}

/** The same rules the server applies; it names one field at a time. */
const validate = (): boolean => {
  const checked = cleanCertificate(draft, new Date())
  for (const field of required) {
    const isWrong = !checked.ok && checked.field === field
    errors[field] = isWrong ? t(`admin.certificates.errors.${field}`) : ''
  }
  return checked.ok
}

const submit = async (): Promise<void> => {
  if (isBusy.value || !validate()) return
  const { entry } = props

  isBusy.value = true
  const isDone = await attempt(
    async () => {
      const image = picture.value ? await upload(picture.value) : draft.image
      must(
        await content.save('certificates', {
          ...draft,
          image,
          ...(entry && { id: entry.id, createdAt: entry.createdAt }),
        }),
      )
    },
    entry ? t('admin.content.saved') : t('admin.content.published'),
  )
  isBusy.value = false
  if (isDone) isOpen.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="isOpen"
    :title="entry ? t('admin.certificates.edit') : t('admin.certificates.add')"
    size="lg"
    :close-on-backdrop="false"
  >
    <form
      class="grid gap-6 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-8"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex flex-col gap-3">
        <img
          v-if="shown"
          :src="shown"
          alt=""
          class="max-h-72 w-full rounded-xl bg-base object-contain"
        />
        <FilePick
          :class="!shown && 'flex-1'"
          :label="shown ? t('admin.certificates.changeImage') : t('admin.certificates.pickImage')"
          :hint="t('admin.certificates.image')"
          accept="image/*"
          icon="image"
          :compact="shown !== ''"
          :error="errors.image"
          @pick="pick"
        />
        <BaseButton v-if="shown" variant="ghost" size="sm" icon-left="trash" @click="removePicture">
          {{ t('admin.certificates.removeImage') }}
        </BaseButton>
      </div>

      <div class="flex flex-col gap-5">
        <BaseInput
          v-model="draft.title"
          :label="t('admin.certificates.name')"
          :placeholder="t('admin.certificates.namePlaceholder')"
          :error="errors.title"
          required
          autocomplete="off"
        />
        <BaseInput
          v-model="draft.issuer"
          :label="t('admin.certificates.issuer')"
          :placeholder="t('admin.certificates.issuerPlaceholder')"
          :error="errors.issuer"
          required
          autocomplete="off"
        />
        <BaseInput
          v-model="draft.date"
          :label="t('admin.certificates.date')"
          placeholder="2026-12-22"
          :hint="t('admin.certificates.dateHint')"
          :error="errors.date"
          required
          autocomplete="off"
        />
        <BaseInput
          v-model="draft.link"
          type="url"
          :label="t('admin.certificates.link')"
          :hint="t('admin.certificates.linkHint')"
          autocomplete="off"
        />
      </div>

      <!-- Lets Enter save from any field: the visible button is outside the form. -->
      <button type="submit" class="hidden" tabindex="-1" aria-hidden="true" />
    </form>

    <template #footer>
      <div class="flex flex-wrap justify-end gap-3">
        <BaseButton variant="ghost" :disabled="isBusy" @click="isOpen = false">
          {{ t('admin.content.cancel') }}
        </BaseButton>
        <BaseButton arrow :loading="isBusy" @click="submit">
          {{ entry ? t('admin.content.save') : t('admin.content.publish') }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
