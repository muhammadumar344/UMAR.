<script setup lang="ts">
import type { ProjectRequest } from '@shared/types'
import { useI18n } from 'vue-i18n'
import { AppIcon, BaseButton } from '@shared/ui'

interface Props {
  request: ProjectRequest
}

defineProps<Props>()

const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
    <!-- Checkmark draws itself in (spec 46) -->
    <div
      class="grid h-20 w-20 place-items-center rounded-full border border-positive/30 bg-positive/10"
    >
      <span class="success-check text-positive">
        <AppIcon name="check" :size="34" :stroke-width="2" />
      </span>
    </div>

    <h1 class="text-h2 mt-10 font-semibold text-balance text-ink">
      {{ t('request.success.title') }}
    </h1>

    <p class="text-lead mt-5 max-w-md text-pretty text-muted">
      {{ t('request.success.subtitle') }}
    </p>

    <!-- Receipt so the visitor can see exactly what was submitted -->
    <dl
      class="mt-12 grid w-full max-w-md gap-px overflow-hidden rounded-xl border border-line bg-line text-left"
    >
      <div class="flex items-center justify-between gap-4 bg-surface px-5 py-3.5">
        <dt class="text-sm text-faint">{{ t('request.success.project') }}</dt>
        <dd class="text-sm text-ink">
          {{ request.projectType ? t(`request.projectType.${request.projectType}.label`) : '—' }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-4 bg-surface px-5 py-3.5">
        <dt class="text-sm text-faint">{{ t('request.success.budget') }}</dt>
        <dd class="text-sm text-ink">
          {{ request.budget ? t(`request.budget.${request.budget}`) : '—' }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-4 bg-surface px-5 py-3.5">
        <dt class="text-sm text-faint">{{ t('request.success.timeline') }}</dt>
        <dd class="text-sm text-ink">
          {{ request.deadline ? t(`request.deadline.${request.deadline}`) : '—' }}
        </dd>
      </div>
      <div class="flex items-center justify-between gap-4 bg-surface px-5 py-3.5">
        <dt class="text-sm text-faint">{{ t('request.success.replyTo') }}</dt>
        <dd class="max-w-[60%] truncate text-sm text-ink">{{ request.email }}</dd>
      </div>
    </dl>

    <div class="mt-10 flex flex-wrap justify-center gap-3">
      <BaseButton to="/" variant="secondary" icon-left="arrow-left">{{
        t('common.backToHome')
      }}</BaseButton>
      <BaseButton to="/work" arrow>{{ t('common.seeMyWork') }}</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.success-check {
  display: inline-flex;
  animation: check-pop 480ms var(--ease-out-soft) both;
}

@keyframes check-pop {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
  60% {
    transform: scale(1.12);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .success-check {
    animation: none;
  }
}
</style>
