<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { profile } from '@data/profile'
import { contactService } from '@shared/api'
import { MESSAGE_LIMIT, cleanDraft, wrongFields } from '@shared/lib/contact-rules.ts'
import { useUiStore } from '@shared/model/ui.store'
import type { ContactDraft } from '@shared/types'
import { BaseButton, BaseInput, BaseTextarea } from '@shared/ui'

/** Short message form for people who aren't ready for the full brief (spec 27). */
const { t } = useI18n()
const uiStore = useUiStore()

const form = reactive<ContactDraft>({ name: '', email: '', message: '' })
const errors = reactive<{ name?: string; email?: string; message?: string }>({})
const isSending = ref(false)
const outcome = ref<'sent' | 'failed' | null>(null)

const validate = (draft: ContactDraft): boolean => {
  const wrong = wrongFields(draft)

  errors.name = wrong.includes('name') ? t('request.validation.name') : undefined
  errors.email = wrong.includes('email') ? t('request.validation.email') : undefined
  errors.message = wrong.includes('message') ? t('request.validation.message') : undefined

  return wrong.length === 0
}

const submit = async (): Promise<void> => {
  const draft = cleanDraft(form)

  outcome.value = null
  if (!validate(draft)) return

  isSending.value = true
  const result = await contactService.sendMessage(draft)
  isSending.value = false

  // What was typed stays in the form, so it can be sent again.
  if (!result.ok) {
    outcome.value = 'failed'
    return
  }

  outcome.value = 'sent'
  form.name = ''
  form.email = ''
  form.message = ''
  uiStore.notify(t('contact.form.successToast'), 'success')
}

/** The way out when sending fails: an email with the same text in it. */
const emailInstead = computed(
  () => `mailto:${profile.email}?body=${encodeURIComponent(form.message)}`,
)
</script>

<template>
  <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
    <div class="grid gap-6 sm:grid-cols-2">
      <BaseInput
        v-model="form.name"
        :label="t('contact.form.name')"
        :placeholder="t('contact.form.namePlaceholder')"
        autocomplete="name"
        required
        :error="errors.name"
      />
      <BaseInput
        v-model="form.email"
        :label="t('contact.form.email')"
        type="email"
        :placeholder="t('contact.form.emailPlaceholder')"
        autocomplete="email"
        required
        :error="errors.email"
      />
    </div>

    <BaseTextarea
      v-model="form.message"
      :label="t('contact.form.message')"
      :placeholder="t('contact.form.messagePlaceholder')"
      :rows="5"
      :maxlength="MESSAGE_LIMIT"
      required
      :error="errors.message"
    />

    <div class="flex flex-wrap items-center gap-4">
      <BaseButton type="submit" size="lg" :loading="isSending" arrow>{{
        t('contact.form.send')
      }}</BaseButton>
      <p v-if="outcome === 'sent'" class="text-sm text-positive">{{ t('contact.form.sent') }}</p>
      <p v-else-if="outcome === 'failed'" role="alert" class="flex-1 basis-64 text-sm text-danger">
        {{ t('contact.form.failed') }}
        <a :href="emailInstead" class="text-ink underline underline-offset-4">{{
          profile.email
        }}</a>
      </p>
    </div>
  </form>
</template>
