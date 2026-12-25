import type { ApiResult } from '@shared/types'
import { fail } from '@shared/types'
import { callContentApi, sendPiece } from './contentApi'

/** The server stores a file in pieces of this size (netlify/lib/media.mts). */
const PIECE = 3 * 1024 * 1024

export const MAX_UPLOAD = 60 * 1024 * 1024

const TRIES = 3

const createMediaId = (): string => {
  const random = crypto.randomUUID().replaceAll('-', '').slice(0, 16)
  return `med_${Date.now().toString(36)}_${random}`
}

export const mediaService = {
  /**
   * Uploads a film or a picture and answers with its address on this site.
   * A piece that did not get through is sent again, so a short break in the
   * connection does not cost the whole upload.
   */
  async upload(
    file: Blob,
    onProgress: (share: number) => void = () => undefined,
  ): Promise<ApiResult<string>> {
    if (file.size > MAX_UPLOAD) return fail('validation', 'size')

    const id = createMediaId()

    for (let part = 0; part * PIECE < file.size; part += 1) {
      const from = part * PIECE
      const piece = file.slice(from, from + PIECE)

      for (let attempt = 1; ; attempt += 1) {
        const sent = await sendPiece(`/api/media/${id}?part=${part}`, piece, (loaded) =>
          onProgress(Math.min(1, (from + loaded) / file.size)),
        )
        if (sent.ok) break
        if (sent.error.code !== 'network' || attempt === TRIES) return sent
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500))
      }
    }

    const finished = await callContentApi<{ url: string }>(`/api/media/${id}`, {
      method: 'POST',
      body: { type: file.type, size: file.size },
      admin: true,
    })

    return finished.ok ? { ok: true, data: finished.data.url } : finished
  },
}
