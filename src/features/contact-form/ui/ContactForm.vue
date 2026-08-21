<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { contactService } from '@shared/api'
import { useUiStore } from '@shared/model/ui.store'
import { BaseButton, BaseInput, BaseTextarea } from '@shared/ui'

/** Short message form for people who aren't ready for the full brief (spec 27). */
const { t } = useI18n()
const uiStore = useUiStore()

const form = reactive({ name: '', email: '', message: '' })
const errors = reactive<{ name?: string; email?: string; message?: string }>({})
const isSending = ref(false)
const isSent = ref(false)

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const validate = (): boolean => {
  errors.name = form.name.trim().length < 2 ? t('request.validation.name') : undefined
  errors.email = EMAIL_PATTERN.test(form.email.trim()) ? undefined : t('request.validation.email')
  errors.message = form.message.trim().length < 10 ? t('request.validation.message') : undefined

  return !errors.name && !errors.email && !errors.message
}

const submit = async (): Promise<void> => {
  if (!validate()) return

  isSending.value = true

  const result = await contactService.sendMessage({
    name: form.name.trim(),
    email: form.email.trim(),
    message: form.message.trim(),
  })

  isSending.value = false

  if (result.ok) {
    isSent.value = true
    form.name = ''
    form.email = ''
    form.message = ''
    uiStore.notify(t('contact.form.successToast'), 'success')
  } else {
    uiStore.notify(result.error.message, 'error')
  }
}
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
      :maxlength="800"
      required
      :error="errors.message"
    />

    <div class="flex flex-wrap items-center gap-4">
      <BaseButton type="submit" size="lg" :loading="isSending" arrow>{{
        t('contact.form.send')
      }}</BaseButton>
      <p v-if="isSent" class="text-sm text-positive">{{ t('contact.form.sent') }}</p>
    </div>
  </form>
</template>
