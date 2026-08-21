<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useRequestStore } from '@features/project-request'
import { PublishProjectModal } from '@features/portfolio-publish'
import { portfolioService } from '@shared/api'
import type { ProjectRequest, RequestStatus } from '@shared/types'

import { formatDate } from '@shared/lib/format'
import type { BadgeTone } from '@shared/ui'
import { BaseBadge, BaseButton, BaseModal, BaseSelect, SectionHeading } from '@shared/ui'

/**
 * Request dashboard (spec 26). Reads from the same service layer as the public
 * form, so it keeps working unchanged once requests live in MongoDB.
 *
 * Access is gated by the router guard; there is no credential handling here.
 */
const { t } = useI18n()
const requestStore = useRequestStore()
const { items, isLoading, countByStatus } = storeToRefs(requestStore)

const activeStatus = ref<RequestStatus | 'all'>('all')
const selected = ref<ProjectRequest | null>(null)
const isDetailOpen = ref(false)

const statuses: (RequestStatus | 'all')[] = [
  'all',
  'new',
  'pending',
  'in-progress',
  'completed',
  'cancelled',
]

const statusTone: Record<RequestStatus, BadgeTone> = {
  new: 'accent',
  pending: 'warning',
  'in-progress': 'accent',
  completed: 'positive',
  cancelled: 'danger',
}

const statusOptions = computed(() =>
  statuses
    .filter((status): status is RequestStatus => status !== 'all')
    .map((status) => ({ value: status, label: t(`admin.status.${status}`) })),
)

const visible = computed(() =>
  activeStatus.value === 'all'
    ? items.value
    : items.value.filter((request) => request.status === activeStatus.value),
)

const openDetail = (request: ProjectRequest): void => {
  selected.value = request
  isDetailOpen.value = true
}

/** Requests already turned into portfolio entries, so we don't ask twice. */
const publishedRequestIds = ref<Set<string>>(new Set())

const refreshPublished = async (): Promise<void> => {
  const result = await portfolioService.getPublished()
  if (!result.ok) return

  publishedRequestIds.value = new Set(
    result.data.map((project) => project.requestId).filter((id): id is string => Boolean(id)),
  )
}

const isPublished = (request: ProjectRequest): boolean => publishedRequestIds.value.has(request.id)

// Publish flow state
const publishTarget = ref<ProjectRequest | null>(null)
const isPublishOpen = ref(false)
const isPromptOpen = ref(false)

const openPublish = (request: ProjectRequest): void => {
  publishTarget.value = request
  isPromptOpen.value = false
  isPublishOpen.value = true
}

const onPublished = async (): Promise<void> => {
  await refreshPublished()
  publishTarget.value = null
}

const changeStatus = async (id: string, status: string): Promise<void> => {
  const next = status as RequestStatus
  await requestStore.updateStatus(id, next)

  const updated = items.value.find((request) => request.id === id)
  if (updated && selected.value?.id === id) selected.value = updated

  // Marking a request complete offers to publish it to the portfolio (task 2).
  if (next === 'completed' && updated && !isPublished(updated)) {
    publishTarget.value = updated
    isPromptOpen.value = true
  }
}

onMounted(() => {
  void requestStore.loadRequests()
  void refreshPublished()
})
</script>

<template>
  <section class="pt-32 pb-24">
    <div class="container-page">
      <SectionHeading
        :eyebrow="t('admin.eyebrow')"
        :title="t('admin.title')"
        :subtitle="t('admin.subtitle', { count: items.length })"
      />

      <!-- Status filter -->
      <div class="mt-10 flex flex-wrap gap-2">
        <button
          v-for="status in statuses"
          :key="status"
          type="button"
          class="rounded-full border px-4 py-2 text-sm transition-all duration-200"
          :class="
            activeStatus === status
              ? 'border-accent bg-accent/10 text-accent'
              : 'border-line text-muted hover:border-line-strong hover:text-ink'
          "
          :aria-pressed="activeStatus === status"
          @click="activeStatus = status"
        >
          {{ status === 'all' ? t('admin.all') : t(`admin.status.${status}`) }}
          <span class="ml-1.5 text-xs opacity-60">
            {{ status === 'all' ? items.length : countByStatus[status] }}
          </span>
        </button>
      </div>

      <p v-if="isLoading" class="mt-12 text-muted">{{ t('admin.loading') }}</p>

      <p v-else-if="items.length === 0" class="mt-12 text-muted">
        {{ t('admin.empty') }}
      </p>

      <p v-else-if="visible.length === 0" class="mt-12 text-muted">{{ t('admin.emptyStatus') }}</p>

      <!-- Request list -->
      <ul v-else class="mt-10 flex flex-col gap-3">
        <li v-for="request in visible" :key="request.id">
          <button
            type="button"
            class="flex w-full flex-wrap items-center gap-4 rounded-xl border border-line bg-surface p-5 text-left transition-all duration-200 hover:border-line-strong"
            @click="openDetail(request)"
          >
            <div class="min-w-0 flex-1">
              <p class="truncate font-medium text-ink">
                {{ request.name }}
                <span class="text-faint">·</span>
                <span class="text-muted">{{ request.email }}</span>
              </p>
              <p class="mt-1 truncate text-sm text-muted">
                {{
                  request.projectType
                    ? t(`request.projectType.${request.projectType}.label`)
                    : t('admin.unspecified')
                }}
                <span class="text-faint">·</span>
                {{ request.budget ? t(`request.budget.${request.budget}`) : '—' }}
              </p>
            </div>

            <span class="font-mono text-xs text-faint">{{ formatDate(request.createdAt) }}</span>

            <BaseBadge v-if="isPublished(request)" tone="positive" size="sm">
              {{ t('publish.alreadyPublished') }}
            </BaseBadge>

            <BaseBadge :tone="statusTone[request.status]" size="sm">
              {{ t(`admin.status.${request.status}`) }}
            </BaseBadge>
          </button>
        </li>
      </ul>
    </div>

    <!-- Detail -->
    <BaseModal v-model:open="isDetailOpen" :title="t('admin.detailTitle')" size="lg">
      <div v-if="selected" class="flex flex-col gap-6">
        <dl
          class="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2"
        >
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.client') }}</dt>
            <dd class="mt-1 text-sm text-ink">{{ selected.name }}</dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.email') }}</dt>
            <dd class="mt-1 truncate text-sm text-ink">{{ selected.email }}</dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.messenger') }}</dt>
            <dd class="mt-1 text-sm text-ink">{{ selected.messenger || '—' }}</dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.company') }}</dt>
            <dd class="mt-1 text-sm text-ink">{{ selected.company || '—' }}</dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.project') }}</dt>
            <dd class="mt-1 text-sm text-ink">
              {{
                selected.projectType ? t(`request.projectType.${selected.projectType}.label`) : '—'
              }}
            </dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.budget') }}</dt>
            <dd class="mt-1 text-sm text-ink">
              {{ selected.budget ? t(`request.budget.${selected.budget}`) : '—' }}
            </dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.deadline') }}</dt>
            <dd class="mt-1 text-sm text-ink">
              {{ selected.deadline ? t(`request.deadline.${selected.deadline}`) : '—' }}
            </dd>
          </div>
          <div class="bg-surface px-5 py-4">
            <dt class="text-xs text-faint">{{ t('admin.fields.created') }}</dt>
            <dd class="mt-1 text-sm text-ink">{{ formatDate(selected.createdAt) }}</dd>
          </div>
        </dl>

        <div>
          <h3 class="text-xs text-faint">{{ t('admin.fields.description') }}</h3>
          <p class="mt-2 leading-relaxed text-muted">{{ selected.description }}</p>
        </div>

        <div v-if="selected.referenceUrl">
          <h3 class="text-xs text-faint">{{ t('admin.fields.reference') }}</h3>
          <p class="mt-2 break-all text-muted">{{ selected.referenceUrl }}</p>
        </div>

        <div v-if="selected.additionalRequirements">
          <h3 class="text-xs text-faint">{{ t('admin.fields.additional') }}</h3>
          <p class="mt-2 leading-relaxed text-muted">{{ selected.additionalRequirements }}</p>
        </div>

        <BaseSelect
          :model-value="selected.status"
          :label="t('admin.fields.status')"
          :options="statusOptions"
          @update:model-value="changeStatus(selected.id, $event)"
        />

        <!-- Completed requests can be published (or re-checked) at any time -->
        <div v-if="selected.status === 'completed'" class="border-t border-line pt-6">
          <BaseButton
            v-if="!isPublished(selected)"
            variant="secondary"
            icon-left="rocket"
            arrow
            @click="openPublish(selected)"
          >
            {{ t('publish.start') }}
          </BaseButton>

          <p v-else class="text-sm text-positive">{{ t('publish.alreadyPublished') }}</p>
        </div>
      </div>
    </BaseModal>

    <!-- Step 1: ask before opening the full form -->
    <BaseModal v-model:open="isPromptOpen" :title="t('publish.prompt')" size="sm">
      <p class="text-sm text-muted">{{ t('publish.promptBody') }}</p>

      <template #footer>
        <div class="flex justify-end gap-3">
          <BaseButton variant="ghost" @click="isPromptOpen = false">
            {{ t('publish.later') }}
          </BaseButton>
          <BaseButton arrow @click="publishTarget && openPublish(publishTarget)">
            {{ t('publish.start') }}
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Step 2: the portfolio details form -->
    <PublishProjectModal
      v-model:open="isPublishOpen"
      :request="publishTarget"
      @published="onPublished"
    />
  </section>
</template>
