import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ApiResult, ProjectRequest, ProjectRequestDraft, RequestStatus } from '@shared/types'
import { requestService } from '@shared/api/requestService'

export const TOTAL_STEPS = 5

const emptyDraft = (): ProjectRequestDraft => ({
  name: '',
  email: '',
  messenger: '',
  company: '',
  projectType: null,
  budget: null,
  deadline: null,
  description: '',
  referenceUrl: '',
  additionalRequirements: '',
})

/** Multi-step form state + submitted requests (spec 42). */
export const useRequestStore = defineStore('request', () => {
  const draft = ref<ProjectRequestDraft>(requestService.readDraft() ?? emptyDraft())
  const step = ref(1)
  const isSubmitting = ref(false)
  const hasFailed = ref(false)
  const submittedRequest = ref<ProjectRequest | null>(null)

  const items = ref<ProjectRequest[]>([])
  const isLoading = ref(false)

  const isFirstStep = computed(() => step.value === 1)
  const isLastStep = computed(() => step.value === TOTAL_STEPS)
  const progress = computed(() => step.value / TOTAL_STEPS)
  const isSubmitted = computed(() => submittedRequest.value !== null)

  const countByStatus = computed<Record<RequestStatus, number>>(() => {
    const counts: Record<RequestStatus, number> = {
      new: 0,
      pending: 0,
      'in-progress': 0,
      completed: 0,
      cancelled: 0,
    }

    for (const request of items.value) {
      counts[request.status] += 1
    }

    return counts
  })

  const updateDraft = (patch: Partial<ProjectRequestDraft>): void => {
    draft.value = { ...draft.value, ...patch }
    requestService.saveDraft(draft.value)
  }

  const goToStep = (next: number): void => {
    step.value = Math.min(Math.max(next, 1), TOTAL_STEPS)
  }

  const nextStep = (): void => goToStep(step.value + 1)
  const previousStep = (): void => goToStep(step.value - 1)

  const submit = async (): Promise<boolean> => {
    isSubmitting.value = true
    hasFailed.value = false

    const result = await requestService.createRequest(draft.value)

    isSubmitting.value = false

    // What was typed stays in the draft, so it can be sent again.
    if (!result.ok) {
      hasFailed.value = true
      return false
    }

    submittedRequest.value = result.data
    items.value = [result.data, ...items.value]
    requestService.clearDraft()

    return true
  }

  const reset = (): void => {
    draft.value = emptyDraft()
    step.value = 1
    hasFailed.value = false
    submittedRequest.value = null
    requestService.clearDraft()
  }

  const loadRequests = async (): Promise<void> => {
    isLoading.value = true
    const result = await requestService.getRequests()
    if (result.ok) items.value = result.data
    isLoading.value = false
  }

  const updateStatus = async (
    id: string,
    status: RequestStatus,
  ): Promise<ApiResult<ProjectRequest>> => {
    const result = await requestService.updateRequestStatus(id, status)
    if (result.ok) {
      items.value = items.value.map((request) => (request.id === id ? result.data : request))
    }
    return result
  }

  return {
    draft,
    step,
    isSubmitting,
    hasFailed,
    submittedRequest,
    items,
    isLoading,
    isFirstStep,
    isLastStep,
    isSubmitted,
    progress,
    countByStatus,
    updateDraft,
    goToStep,
    nextStep,
    previousStep,
    submit,
    reset,
    loadRequests,
    updateStatus,
  }
})
