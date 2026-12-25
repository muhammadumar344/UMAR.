import { useI18n } from 'vue-i18n'
import { mediaService } from '@shared/api'
import type { ApiResult } from '@shared/types'
import { useUiStore } from '@shared/model/ui.store'

/** Something was not saved. The message is ready to be shown. */
class NotSaved extends Error {}

/**
 * Saving in the admin panel takes several steps, and any of them may be refused.
 * `must` and `refuse` stop the rest, `attempt` tells the admin why.
 */
export const useSaving = () => {
  const { t } = useI18n()
  const { notify } = useUiStore()

  const refuse = (message: string): never => {
    throw new NotSaved(message)
  }

  const must = <T>(result: ApiResult<T>): T => {
    if (result.ok) return result.data

    const { code, message } = result.error
    if (code === 'validation' && message === 'size') return refuse(t('admin.content.errors.size'))
    if (code === 'unauthorized' || code === 'network') {
      return refuse(t(`admin.content.errors.${code}`))
    }
    return refuse(t('admin.content.errors.unknown'))
  }

  /** Sends a file and answers with its address on this site. */
  const upload = async (file: Blob, onProgress?: (share: number) => void): Promise<string> =>
    must(await mediaService.upload(file, onProgress))

  /** True when everything went through. */
  const attempt = async (steps: () => Promise<void>, success: string): Promise<boolean> => {
    try {
      await steps()
      notify(success, 'success')
      return true
    } catch (error) {
      if (!(error instanceof NotSaved)) console.error('[admin] saving failed', error)
      const message = error instanceof NotSaved ? error.message : t('admin.content.errors.unknown')
      notify(message, 'error', 8000)
      return false
    }
  }

  return { attempt, must, refuse, upload }
}
