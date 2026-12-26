export type ProjectType =
  'website' | 'landing-page' | 'web-app' | 'backend' | 'ai-integration' | '3d-website' | 'other'

export type BudgetRange = 'under-100' | '100-250' | '250-500' | '500-1000' | '1000-plus'

export type DeadlineRange = 'asap' | '1-week' | '2-4-weeks' | '1-2-months' | 'flexible'

export type RequestStatus = 'new' | 'pending' | 'in-progress' | 'completed' | 'cancelled'

/** What the multi-step form collects (spec 23). */
export interface ProjectRequestDraft {
  name: string
  email: string
  messenger: string
  company: string
  projectType: ProjectType | null
  budget: BudgetRange | null
  deadline: DeadlineRange | null
  description: string
  referenceUrl: string
  additionalRequirements: string
}

/** A stored request: the draft plus everything the system assigns. */
export interface ProjectRequest extends ProjectRequestDraft {
  id: string
  status: RequestStatus
  createdAt: string
  updatedAt: string
}

/** What the contact form collects. */
export interface ContactDraft {
  name: string
  email: string
  message: string
}

export interface ContactMessage extends ContactDraft {
  id: string
  createdAt: string
}

/** Selectable option rendered by the form steps. */
export interface RequestOption<T extends string> {
  value: T
  label: string
  description?: string
}
