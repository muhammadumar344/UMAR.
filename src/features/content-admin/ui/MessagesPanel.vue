<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApiResult, ContactMessage } from '@shared/types'
import { contactService } from '@shared/api'
import { formatDate } from '@shared/lib/format'
import { BaseButton, SectionHeading } from '@shared/ui'
import RemoveDialog from './RemoveDialog.vue'

/** What people wrote through the contact form. */
const { t } = useI18n()

const messages = ref<ContactMessage[]>([])
const isLoading = ref(true)
const problem = ref<'unauthorized' | 'network' | null>(null)
const removed = ref<{ id: string; title: string } | null>(null)

const load = async (): Promise<void> => {
  isLoading.value = true
  problem.value = null

  const result = await contactService.getMessages()
  if (result.ok) messages.value = result.data
  else problem.value = result.error.code === 'unauthorized' ? 'unauthorized' : 'network'

  isLoading.value = false
}

onMounted(load)

const remove = async (id: string): Promise<ApiResult<string>> => {
  const result = await contactService.removeMessage(id)
  if (result.ok) messages.value = messages.value.filter((message) => message.id !== id)
  return result
}

/** A stranger typed this address, so nothing in it may add anything to the link. */
const replyTo = (email: string): string => `mailto:${encodeURIComponent(email).replace('%40', '@')}`
</script>

<template>
  <div>
    <SectionHeading
      :eyebrow="t('admin.eyebrow')"
      :title="t('admin.messages.title')"
      :subtitle="t('admin.messages.subtitle')"
    />

    <p v-if="isLoading" class="mt-12 text-muted">{{ t('admin.messages.loading') }}</p>

    <div v-else-if="problem" class="mt-12 flex flex-col items-start gap-5">
      <p class="text-muted">{{ t(`admin.content.errors.${problem}`) }}</p>
      <BaseButton variant="secondary" size="sm" @click="load">
        {{ t('admin.messages.retry') }}
      </BaseButton>
    </div>

    <p v-else-if="messages.length === 0" class="mt-12 text-muted">
      {{ t('admin.messages.empty') }}
    </p>

    <ul v-else class="mt-10 flex flex-col gap-3">
      <li
        v-for="message in messages"
        :key="message.id"
        class="rounded-xl border border-line bg-surface p-5"
      >
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p class="max-w-full font-medium break-words text-ink">{{ message.name }}</p>
          <p class="max-w-full break-words text-muted">{{ message.email }}</p>
          <span class="font-mono text-xs text-faint sm:ml-auto">
            {{ formatDate(message.createdAt) }}
          </span>
        </div>

        <p class="mt-3 max-w-3xl leading-relaxed break-words whitespace-pre-line text-muted">
          {{ message.message }}
        </p>

        <div class="mt-3 -mb-2 flex justify-end gap-1">
          <BaseButton :href="replyTo(message.email)" variant="ghost" size="sm" icon-left="mail">
            {{ t('admin.messages.reply') }}
          </BaseButton>
          <BaseButton
            variant="ghost"
            size="sm"
            icon-left="trash"
            @click="removed = { id: message.id, title: message.name }"
          >
            {{ t('admin.content.remove') }}
          </BaseButton>
        </div>
      </li>
    </ul>

    <RemoveDialog v-model:entry="removed" :remove="remove" text-key="admin.messages.removeText" />
  </div>
</template>
