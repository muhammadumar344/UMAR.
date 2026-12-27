<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useProjectStore } from '@entities/project'
import { useRequestStore } from '@features/project-request'
import {
  CertificatesPanel,
  MessagesPanel,
  RemoveDialog,
  VideosPanel,
} from '@features/content-admin'
import { PublishProjectModal } from '@features/portfolio-publish'
import { hasAdminPassword, portfolioService, requestService, setAdminPassword } from '@shared/api'
import type { ApiError, Project, ProjectRequest, RequestStatus } from '@shared/types'

import { formatDate } from '@shared/lib/format'
import { useSaving } from '@shared/lib/useSaving'
import type { BadgeTone } from '@shared/ui'
import { BaseBadge, BaseButton, BaseInput, BaseModal, BaseSelect, SectionHeading } from '@shared/ui'

/**
 * Request dashboard (spec 26).
 *
 * The password is never compared here — it is held in memory for the session and
 * sent with each API call, and the Netlify Function checks it against
 * ADMIN_PASSWORD server-side. A wrong password simply means the API returns 401
 * and the list stays locked (spec 53: no credentials in the client).
 *
 * Running `vite dev` there is no API, so the local fallback unlocks immediately
 * and reads from localStorage.
 */
const { t } = useI18n()
const { attempt, must } = useSaving()
const projectStore = useProjectStore()
const requestStore = useRequestStore()
const { items, isLoading, countByStatus } = storeToRefs(requestStore)

const sections = ['requests', 'messages', 'videos', 'certificates'] as const
const section = ref<(typeof sections)[number]>('requests')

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
const published = ref<Project[]>([])

const refreshPublished = async (): Promise<void> => {
  const result = await portfolioService.getPublished()
  if (result.ok) published.value = result.data
}

const publishedAs = (request: ProjectRequest): Project | undefined =>
  published.value.find((project) => project.requestId === request.id)

const isPublished = (request: ProjectRequest): boolean => publishedAs(request) !== undefined

/** The project about to leave the portfolio, while the dialog asks once more. */
const leaving = ref<{ id: string; title: string } | null>(null)

const askUnpublish = (request: ProjectRequest): void => {
  const project = publishedAs(request)
  if (!project) return

  isDetailOpen.value = false
  leaving.value = { id: project.id, title: project.name }
}

const unpublish = async (id: string): ReturnType<typeof portfolioService.unpublish> => {
  const result = await portfolioService.unpublish(id)
  await onPublished()
  return result
}

// Publish flow state
const publishTarget = ref<ProjectRequest | null>(null)
const isPublishOpen = ref(false)
const isPromptOpen = ref(false)

const openPublish = (request: ProjectRequest): void => {
  publishTarget.value = request
  isPromptOpen.value = false
  isPublishOpen.value = true
}

/** The panel and the pages of the site show the change without a reload. */
const onPublished = async (): Promise<void> => {
  await refreshPublished()
  await projectStore.loadProjects(true)
  publishTarget.value = null
}

/** Counts refused changes, to draw the list of statuses anew with the one that is stored. */
const refusals = ref(0)

const changeStatus = async (id: string, status: string): Promise<void> => {
  const next = status as RequestStatus
  const isSaved = await attempt(
    async () => void must(await requestStore.updateStatus(id, next)),
    t('admin.content.saved'),
  )
  if (!isSaved) {
    refusals.value += 1
    return
  }

  const updated = items.value.find((request) => request.id === id)
  if (updated && selected.value?.id === id) selected.value = updated

  // Marking a request complete offers to publish it to the portfolio (task 2).
  if (next === 'completed' && updated && !isPublished(updated)) {
    publishTarget.value = updated
    isPromptOpen.value = true
  }
}

// --- unlock ----------------------------------------------------------------

/**
 * Starts locked. A probe without a password tells what is there: a server
 * refuses it, or says that no password has been set yet. Only plain `vite dev`
 * lets it through, so the panel opens straight onto the localStorage data rather
 * than asking for a password no server could check.
 */
const isUnlocked = ref(false)
const needsPassword = ref(true)
const password = ref('')
const unlockError = ref('')
const isUnlocking = ref(false)

const load = async (): Promise<void> => {
  await requestStore.loadRequests()
  await refreshPublished()
}

const refusalText = ({ code }: ApiError): string => {
  if (code === 'unauthorized') return t('admin.unlock.wrong')
  if (code === 'not_configured') return t('admin.unlock.notConfigured')
  return t('admin.unlock.offline')
}

const unlock = async (): Promise<void> => {
  if (!password.value) return

  isUnlocking.value = true
  unlockError.value = ''

  setAdminPassword(password.value)
  const result = await requestService.getRequests()

  isUnlocking.value = false

  if (!result.ok) {
    setAdminPassword('')
    unlockError.value = refusalText(result.error)
    return
  }

  password.value = ''
  isUnlocked.value = true
  await load()
}

const lock = (): void => {
  setAdminPassword('')
  isUnlocked.value = false
  items.value = []
}

onMounted(async () => {
  // Back on this page during one visit: the password is asked for again.
  if (hasAdminPassword()) return

  const probe = await requestService.getRequests()

  if (probe.ok) {
    needsPassword.value = false
    isUnlocked.value = true
    await load()
  } else if (probe.error.code === 'not_configured') {
    unlockError.value = refusalText(probe.error)
  }
})
</script>

<template>
  <section class="pt-32 pb-24">
    <!-- Locked: nothing is fetched until the server accepts the password. -->
    <div v-if="!isUnlocked" class="container-page">
      <div class="mx-auto max-w-md">
        <SectionHeading
          :level="1"
          :eyebrow="t('admin.eyebrow')"
          :title="t('admin.unlock.title')"
          :subtitle="t('admin.unlock.subtitle')"
        />

        <form class="mt-10 flex flex-col gap-5" @submit.prevent="unlock">
          <BaseInput
            v-model="password"
            :label="t('admin.unlock.password')"
            type="password"
            autocomplete="current-password"
            :error="unlockError"
          />

          <BaseButton type="submit" size="lg" :loading="isUnlocking" arrow block>
            {{ t('admin.unlock.submit') }}
          </BaseButton>
        </form>
      </div>
    </div>

    <div v-else class="container-page">
      <div
        class="mb-12 flex gap-7 overflow-x-auto border-b border-line"
        role="group"
        :aria-label="t('admin.tabs.label')"
      >
        <button
          v-for="name in sections"
          :key="name"
          type="button"
          class="border-b py-3 text-sm whitespace-nowrap transition-colors duration-200"
          :class="
            section === name
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:text-ink'
          "
          :aria-pressed="section === name"
          @click="section = name"
        >
          {{ t(`admin.tabs.${name}`) }}
        </button>
      </div>

      <MessagesPanel v-if="section === 'messages'" />
      <VideosPanel v-else-if="section === 'videos'" />
      <CertificatesPanel v-else-if="section === 'certificates'" />
    </div>

    <div v-if="isUnlocked && section === 'requests'" class="container-page">
      <SectionHeading
        :eyebrow="t('admin.eyebrow')"
        :title="t('admin.title')"
        :subtitle="t('admin.subtitle', { count: items.length })"
      />

      <div v-if="needsPassword" class="mt-6">
        <BaseButton variant="ghost" size="sm" icon-left="x" @click="lock">
          {{ t('admin.unlock.lock') }}
        </BaseButton>
      </div>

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
          :key="refusals"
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

          <div v-else class="flex flex-wrap items-center justify-between gap-4">
            <p class="text-sm text-positive">{{ t('publish.alreadyPublished') }}</p>
            <BaseButton variant="ghost" size="sm" icon-left="trash" @click="askUnpublish(selected)">
              {{ t('publish.unpublish') }}
            </BaseButton>
          </div>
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

    <RemoveDialog v-model:entry="leaving" :remove="unpublish" />
  </section>
</template>
