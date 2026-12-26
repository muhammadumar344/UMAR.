import type { ApiResult, ContactDraft, ContactMessage } from '@shared/types'
import { callContentApi } from './contentApi'

/**
 * Messages from the contact form (netlify/functions/messages.mts).
 *
 * The browser keeps no copy to fall back on: when this says that a message is
 * sent, the server has it.
 */
export const contactService = {
  sendMessage: (draft: ContactDraft): Promise<ApiResult<ContactMessage>> =>
    callContentApi<ContactMessage>('/api/messages', { method: 'POST', body: draft }),

  getMessages: (): Promise<ApiResult<ContactMessage[]>> =>
    callContentApi<ContactMessage[]>('/api/messages', { admin: true }),

  removeMessage: (id: string): Promise<ApiResult<string>> =>
    callContentApi<string>(`/api/messages?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      admin: true,
    }),
}
