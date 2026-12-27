<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PortfolioDraft, ProjectCategory, ProjectRequest } from '@shared/types'
import { portfolioService } from '@shared/api'
import { localeMeta, type Locale } from '@shared/i18n'
import { projectCategories, toSlug } from '@shared/lib/content-rules.ts'
import { useSaving } from '@shared/lib/useSaving'
import { BaseButton, BaseInput, BaseModal, BaseSelect, BaseTextarea } from '@shared/ui'

/**
 * Publish flow for a completed request (task 2).
 *
 * Opens when the admin marks a request Completed. Fields that can be inferred
 * from the request are pre-filled; everything public still needs the admin's
 * confirmation before it goes live, which is the "after approval" step.
 */
interface Props {
  request: ProjectRequest | null
}

const props = defineProps<Props>()

const emit = defineEmits<{ published: [] }>()

const isOpen = defineModel<boolean>('open', { default: false })

const { t, locale } = useI18n()
const { attempt, must } = useSaving()

const isSaving = ref(false)

/** The fields that can be refused. What is wrong stands under the field itself. */
const FIELDS = ['name', 'summary', 'slug', 'coverUrl', 'liveUrl', 'repoUrl'] as const
type Field = (typeof FIELDS)[number]
const wrong = ref<Field | null>(null)

const errorOf = (field: Field): string | undefined =>
  wrong.value === field ? t(`publish.validation.${field}`) : undefined

/** Request project types map onto portfolio categories. */
const categoryFromRequest = (request: ProjectRequest | null): ProjectCategory => {
  switch (request?.projectType) {
    case 'website':
      return 'Website'
    case 'landing-page':
      return 'Landing Page'
    case 'backend':
      return 'Backend'
    case 'ai-integration':
      return 'AI Integration'
    case '3d-website':
      return '3D / Interactive'
    default:
      return 'Web Application'
  }
}

const emptyDraft = (): PortfolioDraft => ({
  name: '',
  slug: '',
  category: 'Web Application',
  year: String(new Date().getFullYear()),
  technologies: '',
  coverUrl: '',
  liveUrl: '',
  repoUrl: '',
  featured: true,
  summary: '',
  statement: '',
  overview: '',
  problem: '',
  solution: '',
  role: '',
  challenges: '',
  process: '',
  features: '',
  results: '',
  architecture: '',
})

const draft = reactive<PortfolioDraft>(emptyDraft())

/** Seed the form from the request each time the modal opens. */
watch(isOpen, (open) => {
  if (!open) return

  wrong.value = null
  Object.assign(draft, emptyDraft())

  const request = props.request
  if (!request) return

  draft.category = categoryFromRequest(request)
  draft.name = request.company.trim() || request.name.trim()
  // The client's own brief is the best starting point for the overview.
  draft.overview = request.description.trim()
  draft.problem = request.description.trim()
})

const categoryOptions = computed(() =>
  projectCategories.map((category) => ({
    value: category,
    label: t(`project.category.${category}`),
  })),
)

const slugPreview = computed(() => toSlug(draft.slug || draft.name))

const languageNote = computed(() =>
  t('publish.localeNote', { language: localeMeta[locale.value as Locale].label }),
)

const form = ref<HTMLFormElement | null>(null)

const submit = async (): Promise<void> => {
  isSaving.value = true
  const result = await portfolioService.publish(draft, {
    requestId: props.request?.id,
    locale: locale.value,
  })
  isSaving.value = false

  const refused = result.ok ? undefined : FIELDS.find((field) => field === result.error.message)
  wrong.value = refused ?? null

  if (refused) {
    // The form is longer than the screen, the field may be out of sight.
    await nextTick()
    form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  const isDone = await attempt(() => Promise.resolve(void must(result)), t('publish.published'))
  if (!isDone) return

  isOpen.value = false
  emit('published')
}
</script>

<template>
  <BaseModal v-model:open="isOpen" :title="t('publish.title')" size="lg" :close-on-backdrop="false">
    <form ref="form" class="flex flex-col gap-8" novalidate @submit.prevent="submit">
      <p class="text-sm text-muted">{{ t('publish.subtitle') }}</p>

      <!-- Basics -->
      <fieldset class="flex flex-col gap-5">
        <legend class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">
          {{ t('publish.sections.basics') }}
        </legend>

        <div class="grid gap-5 sm:grid-cols-2">
          <BaseInput
            v-model="draft.name"
            :label="t('publish.fields.name')"
            :placeholder="t('publish.fields.namePlaceholder')"
            required
            :error="errorOf('name')"
          />
          <BaseInput
            v-model="draft.slug"
            :label="t('publish.fields.slug')"
            :placeholder="slugPreview"
            :hint="t('publish.fields.slugHint')"
            :error="errorOf('slug')"
          />
          <BaseSelect
            v-model="draft.category"
            :label="t('publish.fields.category')"
            :options="categoryOptions"
          />
          <BaseInput v-model="draft.year" :label="t('publish.fields.year')" />
        </div>

        <BaseInput
          v-model="draft.technologies"
          :label="t('publish.fields.technologies')"
          placeholder="Vue, TypeScript, Node.js"
          :hint="t('publish.fields.technologiesHint')"
        />

        <BaseTextarea
          v-model="draft.summary"
          :label="t('publish.fields.summary')"
          :placeholder="t('publish.fields.summaryPlaceholder')"
          :rows="2"
          :maxlength="160"
          required
          :error="errorOf('summary')"
        />

        <label class="flex items-center gap-3 text-sm text-muted">
          <input
            v-model="draft.featured"
            type="checkbox"
            class="h-4 w-4 rounded border-line-strong bg-base accent-[var(--color-accent)]"
          />
          {{ t('publish.fields.featured') }}
        </label>
      </fieldset>

      <!-- Case study -->
      <fieldset class="flex flex-col gap-5 border-t border-line pt-8">
        <legend class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">
          {{ t('publish.sections.story') }}
        </legend>

        <BaseInput v-model="draft.statement" :label="t('publish.fields.statement')" />
        <BaseTextarea v-model="draft.overview" :label="t('publish.fields.overview')" :rows="3" />
        <BaseTextarea v-model="draft.problem" :label="t('publish.fields.problem')" :rows="3" />
        <BaseTextarea v-model="draft.solution" :label="t('publish.fields.solution')" :rows="3" />
        <BaseInput v-model="draft.role" :label="t('publish.fields.role')" />

        <BaseTextarea
          v-model="draft.challenges"
          :label="t('publish.fields.challenges')"
          :hint="t('publish.fields.listHint')"
          :rows="3"
        />
        <BaseTextarea
          v-model="draft.process"
          :label="t('publish.fields.process')"
          :hint="t('publish.fields.listHint')"
          :rows="3"
        />
        <BaseTextarea
          v-model="draft.features"
          :label="t('publish.fields.features')"
          :hint="t('publish.fields.listHint')"
          :rows="3"
        />
        <BaseTextarea
          v-model="draft.results"
          :label="t('publish.fields.results')"
          :hint="t('publish.fields.resultsHint')"
          :rows="3"
        />
        <BaseTextarea
          v-model="draft.architecture"
          :label="t('publish.fields.architecture')"
          :rows="2"
        />
      </fieldset>

      <!-- Links -->
      <fieldset class="flex flex-col gap-5 border-t border-line pt-8">
        <legend class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">
          {{ t('publish.sections.links') }}
        </legend>

        <BaseInput
          v-model="draft.coverUrl"
          :label="t('publish.fields.cover')"
          type="url"
          :hint="t('publish.fields.coverHint')"
          :error="errorOf('coverUrl')"
        />
        <div class="grid gap-5 sm:grid-cols-2">
          <BaseInput
            v-model="draft.liveUrl"
            :label="t('publish.fields.live')"
            type="url"
            :error="errorOf('liveUrl')"
          />
          <BaseInput
            v-model="draft.repoUrl"
            :label="t('publish.fields.repo')"
            type="url"
            :error="errorOf('repoUrl')"
          />
        </div>
      </fieldset>

      <p class="text-xs text-faint">{{ languageNote }}</p>
    </form>

    <template #footer>
      <div class="flex flex-wrap justify-end gap-3">
        <BaseButton variant="ghost" @click="isOpen = false">{{ t('publish.later') }}</BaseButton>
        <BaseButton :loading="isSaving" arrow @click="submit">
          {{ t('publish.submit') }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
