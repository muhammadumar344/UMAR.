export { storageService } from './storageService'
export { projectService } from './projectService'
export { portfolioService, toSlug } from './portfolioService'
export { requestService, setAdminPassword, hasAdminPassword, isApiMissing } from './requestService'
export { contentService } from './contentService'
export { mediaService } from './mediaService'
export { contactService } from './contactService'
export type { ContactDraft } from './contactService'

/**
 * `httpClient` is deliberately NOT re-exported here.
 *
 * Everything that imports from '@shared/api' would otherwise pull axios into
 * the initial bundle (~48 kB) for a backend that does not exist yet. Import it
 * directly from '@shared/api/httpClient' inside the service that needs it, at
 * the point the REST API goes live (spec 38/54).
 */
