<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { profile } from '@data/profile'
import { useRequestStore, TOTAL_STEPS } from '../model/request.store'
import { validateStep, hasErrors, type StepErrors } from '../model/validation'
import { budgetValues, deadlineValues, projectTypeValues } from '@shared/config'
import type { BudgetRange, DeadlineRange, ProjectType } from '@shared/types'
import { useUiStore } from '@shared/model/ui.store'
import { useReducedMotion } from '@shared/lib/useReducedMotion'
import { gsap, registerGsap } from '@shared/lib/gsap'
import { BaseButton, BaseInput, BaseTextarea } from '@shared/ui'
import OptionGrid from './OptionGrid.vue'

/**
 * Five-step request form (spec 23/24). Each step validates on advance only —
 * the visitor is never shown an error for a field they haven't reached yet.
 */
const { t } = useI18n()
const requestStore = useRequestStore()
const uiStore = useUiStore()
const prefersReducedMotion = useReducedMotion()

const { draft, step, isSubmitting, hasFailed } = storeToRefs(requestStore)

const errors = ref<StepErrors>({})
/** 1 when moving forward, -1 when going back — drives the slide direction. */
const direction = ref(1)

/** Step ids line up with `request.steps.*` in the message files. */
const STEP_IDS = ['type', 'budget', 'deadline', 'details', 'contact'] as const

const currentStepId = computed(() => STEP_IDS[step.value - 1] ?? STEP_IDS[0])

/** Options are built from the value lists, with wording resolved per locale. */
const projectTypeOptions = computed(() =>
  projectTypeValues.map((value) => ({
    value,
    label: t(`request.projectType.${value}.label`),
    description: t(`request.projectType.${value}.description`),
  })),
)

const budgetOptions = computed(() =>
  budgetValues.map((value) => ({ value, label: t(`request.budget.${value}`) })),
)

const deadlineOptions = computed(() =>
  deadlineValues.map((value) => ({ value, label: t(`request.deadline.${value}`) })),
)

/** Validation returns i18n keys; resolve them at render time. */
const errorText = (key: string | undefined): string | undefined => (key ? t(key) : undefined)

/**
 * Steps are animated with GSAP on change rather than with
 * `<Transition mode="out-in">`.
 *
 * That mode parks the pending "enter" in the transition's internal state while
 * the old step leaves, and any re-render of the surrounding tree during that
 * window discards it. The symptom here was ugly and easy to miss: the step
 * heading advanced while the old step's options stayed on screen, so the form
 * could not be completed at all.
 */
const stepPanel = ref<HTMLElement | null>(null)

watch(step, () => {
  if (prefersReducedMotion.value) return

  const element = stepPanel.value
  if (!element) return

  registerGsap()

  gsap.fromTo(
    element,
    { autoAlpha: 0, x: direction.value * 28 },
    { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out' },
  )
})

const goNext = async (): Promise<void> => {
  const stepErrors = validateStep(step.value, draft.value)
  errors.value = stepErrors

  if (hasErrors(stepErrors)) return

  direction.value = 1

  if (step.value < TOTAL_STEPS) {
    requestStore.nextStep()
    return
  }

  const success = await requestStore.submit()

  if (success) {
    uiStore.notify(t('request.success.toast'), 'success')
  } else {
    uiStore.notify(t('request.failedToast'), 'error')
  }
}

/** The way out when sending fails: an email with everything that was typed. */
const emailInstead = computed(() => {
  const { projectType, budget, deadline, ...typed } = draft.value
  const text = [
    projectType && t(`request.projectType.${projectType}.label`),
    budget && t(`request.budget.${budget}`),
    deadline && t(`request.deadline.${deadline}`),
    typed.description,
    typed.referenceUrl,
    typed.additionalRequirements,
    [typed.name, typed.company, typed.messenger].filter(Boolean).join(', '),
  ]
  return `mailto:${profile.email}?body=${encodeURIComponent(text.filter(Boolean).join('\n\n'))}`
})

const goBack = (): void => {
  direction.value = -1
  errors.value = {}
  requestStore.previousStep()
}

/** Selecting an option auto-clears that step's error. */
const selectProjectType = (value: string): void => {
  requestStore.updateDraft({ projectType: value as ProjectType })
  errors.value = {}
}

const selectBudget = (value: string): void => {
  requestStore.updateDraft({ budget: value as BudgetRange })
  errors.value = {}
}

const selectDeadline = (value: string): void => {
  requestStore.updateDraft({ deadline: value as DeadlineRange })
  errors.value = {}
}
</script>

<template>
  <div class="mx-auto w-full max-w-2xl">
    <!-- Progress (spec 24) -->
    <div class="mb-12">
      <div class="flex items-baseline justify-between">
        <span class="font-mono text-xs tracking-[0.2em] text-faint">
          {{ String(step).padStart(2, '0') }} / {{ String(TOTAL_STEPS).padStart(2, '0') }}
        </span>
        <span class="font-mono text-xs text-faint">
          {{ Math.round((step / TOTAL_STEPS) * 100) }}%
        </span>
      </div>

      <div
        class="mt-3 h-px w-full overflow-hidden bg-line"
        role="progressbar"
        :aria-valuenow="step"
        aria-valuemin="1"
        :aria-valuemax="TOTAL_STEPS"
        :aria-label="t('a11y.stepOf', { current: step, total: TOTAL_STEPS })"
      >
        <div
          class="h-full bg-accent transition-[width] duration-500 ease-[var(--ease-out-soft)]"
          :style="{ width: `${(step / TOTAL_STEPS) * 100}%` }"
        />
      </div>
    </div>

    <form novalidate @submit.prevent="goNext">
      <!-- aria-live announces each new step to screen readers -->
      <div aria-live="polite" aria-atomic="true">
        <h1 class="text-h3 font-semibold text-balance text-ink">
          {{ t(`request.steps.${currentStepId}.title`) }}
        </h1>
        <p class="mt-3 text-muted">{{ t(`request.steps.${currentStepId}.subtitle`) }}</p>
      </div>

      <div class="relative mt-10 overflow-hidden">
        <div ref="stepPanel">
          <!-- Step 1: project type -->
          <div v-if="step === 1" key="1">
            <OptionGrid
              name="project-type"
              :options="projectTypeOptions"
              :model-value="draft.projectType"
              :error="errorText(errors.projectType)"
              @update:model-value="selectProjectType"
            />
          </div>

          <!-- Step 2: budget -->
          <div v-else-if="step === 2" key="2">
            <OptionGrid
              name="budget"
              :options="budgetOptions"
              :model-value="draft.budget"
              :error="errorText(errors.budget)"
              @update:model-value="selectBudget"
            />
          </div>

          <!-- Step 3: timeline -->
          <div v-else-if="step === 3" key="3">
            <OptionGrid
              name="deadline"
              :options="deadlineOptions"
              :model-value="draft.deadline"
              :error="errorText(errors.deadline)"
              @update:model-value="selectDeadline"
            />
          </div>

          <!-- Step 4: detail -->
          <div v-else-if="step === 4" key="4" class="flex flex-col gap-6">
            <BaseTextarea
              :model-value="draft.description"
              :label="t('request.fields.description')"
              :placeholder="t('request.fields.descriptionPlaceholder')"
              :rows="6"
              :maxlength="1200"
              required
              :error="errorText(errors.description)"
              @update:model-value="requestStore.updateDraft({ description: $event })"
            />

            <BaseInput
              :model-value="draft.referenceUrl"
              :label="t('request.fields.reference')"
              type="url"
              :placeholder="t('request.fields.referencePlaceholder')"
              :error="errorText(errors.referenceUrl)"
              @update:model-value="requestStore.updateDraft({ referenceUrl: $event })"
            />

            <BaseTextarea
              :model-value="draft.additionalRequirements"
              :label="t('request.fields.additional')"
              :placeholder="t('request.fields.additionalPlaceholder')"
              :rows="3"
              :maxlength="600"
              @update:model-value="requestStore.updateDraft({ additionalRequirements: $event })"
            />
          </div>

          <!-- Step 5: contact -->
          <div v-else key="5" class="flex flex-col gap-6">
            <div class="grid gap-6 sm:grid-cols-2">
              <BaseInput
                :model-value="draft.name"
                :label="t('request.fields.name')"
                :placeholder="t('request.fields.namePlaceholder')"
                autocomplete="name"
                required
                :error="errorText(errors.name)"
                @update:model-value="requestStore.updateDraft({ name: $event })"
              />

              <BaseInput
                :model-value="draft.email"
                :label="t('request.fields.email')"
                type="email"
                :placeholder="t('request.fields.emailPlaceholder')"
                autocomplete="email"
                required
                :error="errorText(errors.email)"
                @update:model-value="requestStore.updateDraft({ email: $event })"
              />
            </div>

            <div class="grid gap-6 sm:grid-cols-2">
              <BaseInput
                :model-value="draft.messenger"
                :label="t('request.fields.messenger')"
                :placeholder="t('request.fields.messengerPlaceholder')"
                @update:model-value="requestStore.updateDraft({ messenger: $event })"
              />

              <BaseInput
                :model-value="draft.company"
                :label="t('request.fields.company')"
                :placeholder="t('request.fields.companyPlaceholder')"
                autocomplete="organization"
                @update:model-value="requestStore.updateDraft({ company: $event })"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="mt-10 flex items-center justify-between gap-4 border-t border-line pt-8">
        <BaseButton
          v-if="step > 1"
          type="button"
          variant="ghost"
          icon-left="arrow-left"
          @click="goBack"
          >{{ t('common.back') }}</BaseButton
        >
        <span v-else />

        <BaseButton type="submit" size="lg" :loading="isSubmitting" arrow>
          {{ step === TOTAL_STEPS ? t('request.submit') : t('common.continue') }}
        </BaseButton>
      </div>

      <p v-if="hasFailed && step === TOTAL_STEPS" role="alert" class="mt-5 text-sm text-danger">
        {{ t('request.failed') }}
        <a :href="emailInstead" class="text-ink underline underline-offset-4">{{
          profile.email
        }}</a>
      </p>
    </form>
  </div>
</template>

<style scoped>
/* Horizontal slide between steps (spec 24). */
.step-next-enter-active,
.step-next-leave-active,
.step-back-enter-active,
.step-back-leave-active {
  transition:
    opacity 260ms var(--ease-out-soft),
    transform 260ms var(--ease-out-soft);
}

.step-next-enter-from {
  opacity: 0;
  transform: translateX(28px);
}

.step-next-leave-to {
  opacity: 0;
  transform: translateX(-28px);
}

.step-back-enter-from {
  opacity: 0;
  transform: translateX(-28px);
}

.step-back-leave-to {
  opacity: 0;
  transform: translateX(28px);
}

.step-instant-enter-active,
.step-instant-leave-active {
  transition: opacity 1ms linear;
}
</style>
