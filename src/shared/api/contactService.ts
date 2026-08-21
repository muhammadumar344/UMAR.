import type { ApiResult, ContactMessage } from '@shared/types'
import { fail, ok } from '@shared/types'
import { StorageKeys, env } from '@shared/config'
import { createId } from '@shared/lib/id'
import { storageService } from './storageService'

export interface ContactDraft {
  name: string
  email: string
  message: string
}

/** Mirrors POST /api/contact for the future backend (spec 54). */
export const contactService = {
  async sendMessage(draft: ContactDraft): Promise<ApiResult<ContactMessage>> {
    if (env.useRemoteApi) {
      return fail('network', 'Remote API is configured but not implemented yet.')
    }

    const message: ContactMessage = {
      ...draft,
      id: createId('msg'),
      createdAt: new Date().toISOString(),
    }

    const stored = storageService.read<ContactMessage[]>(StorageKeys.messages, [])
    const existing = stored.ok ? stored.data : []

    const saved = storageService.write(StorageKeys.messages, [message, ...existing])
    if (!saved.ok) return saved

    return ok(message)
  },

  async getMessages(): Promise<ApiResult<ContactMessage[]>> {
    const stored = storageService.read<ContactMessage[]>(StorageKeys.messages, [])
    return stored.ok ? ok(stored.data) : stored
  },
}
