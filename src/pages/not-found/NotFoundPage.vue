<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { BaseButton } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <section class="container-page flex min-h-[70vh] flex-col justify-center py-32">
    <p class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">
      {{ t('notFound.eyebrow') }}
    </p>

    <h1 class="text-h2 font-semibold text-balance text-ink">{{ t('notFound.title') }}</h1>

    <p class="text-lead mt-6 max-w-xl text-muted">{{ t('notFound.subtitle') }}</p>

    <div class="mt-10">
      <BaseButton to="/" arrow>{{ t('common.backToHome') }}</BaseButton>
    </div>
  </section>
</template>
