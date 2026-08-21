<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import { ProjectRequestForm, RequestSuccess, useRequestStore } from '@features/project-request'
import { profile } from '@data/profile'
import { AppIcon } from '@shared/ui'

/**
 * Focused request flow on the blank layout — no navbar competing with the form.
 */
const { t } = useI18n()
const requestStore = useRequestStore()
const { submittedRequest } = storeToRefs(requestStore)

// Leaving after a successful send resets the flow for the next visit.
onBeforeUnmount(() => {
  if (submittedRequest.value) requestStore.reset()
})
</script>

<template>
  <div class="min-h-dvh">
    <!-- Minimal chrome: just a way back -->
    <div class="container-page flex items-center justify-between py-7">
      <RouterLink
        to="/"
        class="text-lg font-semibold tracking-tight text-ink transition-opacity duration-200 hover:opacity-70"
      >
        {{ profile.shortName.toUpperCase() }}<span class="text-accent">.</span>
      </RouterLink>

      <RouterLink
        to="/"
        class="flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-ink"
      >
        <AppIcon name="x" :size="16" />
        {{ t('common.close') }}
      </RouterLink>
    </div>

    <div class="container-page pb-24">
      <RequestSuccess v-if="submittedRequest" :request="submittedRequest" />
      <div v-else class="pt-10">
        <ProjectRequestForm />
      </div>
    </div>
  </div>
</template>
