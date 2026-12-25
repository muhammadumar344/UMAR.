<script setup lang="ts" generic="T extends { id: string; title: string }">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useContentStore } from '@entities/content'
import { BaseButton, BaseModal } from '@shared/ui'
import { useSaving } from '../lib/useSaving'

/** Asks once more before an entry is gone for good. Open while there is one. */
interface Props {
  kind: 'videos' | 'certificates'
}

const props = defineProps<Props>()

const entry = defineModel<T | null>('entry', { required: true })

const { t } = useI18n()
const content = useContentStore()
const { attempt, must } = useSaving()

const isOpen = computed({
  get: () => entry.value !== null,
  set: (open) => {
    if (!open) entry.value = null
  },
})

/** Stays while the dialog fades away. */
const title = ref('')
watch(entry, (next) => {
  if (next) title.value = next.title
})

const isBusy = ref(false)

const remove = async (): Promise<void> => {
  const id = entry.value?.id
  if (!id) return

  isBusy.value = true
  const isDone = await attempt(
    async () => void must(await content.remove(props.kind, id)),
    t('admin.content.removed'),
  )
  isBusy.value = false
  if (isDone) entry.value = null
}
</script>

<template>
  <BaseModal v-model:open="isOpen" :title="t('admin.content.removeTitle')" size="sm">
    <p class="text-sm leading-relaxed text-muted">
      {{ t('admin.content.removeText', { title }) }}
    </p>

    <template #footer>
      <div class="flex flex-wrap justify-end gap-3">
        <BaseButton variant="ghost" @click="isOpen = false">
          {{ t('admin.content.cancel') }}
        </BaseButton>
        <BaseButton icon-left="trash" :loading="isBusy" @click="remove">
          {{ t('admin.content.remove') }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
