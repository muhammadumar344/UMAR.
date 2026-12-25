import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { ApiResult, Certificate, ContentKind, SiteContent, Video } from '@shared/types'
import { contentService } from '@shared/api'
import { i18n } from '@shared/i18n'
import { groupVideos } from '@shared/lib/video-groups.ts'
import { certificates as ownCertificates } from '@data/certificates'
import { videos as ownVideos, type BuiltInVideo } from '@data/videos'

/**
 * Videos and certificates: what comes with the site (src/data) and what was
 * added in the admin panel, minus what was hidden there. The built-in part is
 * there at once, so no page waits for the server.
 */
export const useContentStore = defineStore('content', () => {
  const added = ref<SiteContent>(contentService.remembered())
  /** The server has answered, or did not. Until then something may be missing. */
  const isLoaded = ref(false)

  let loading: Promise<void> | null = null

  /** Asks the server once per visit, whichever page needs it first. */
  const load = (): Promise<void> => {
    loading ??= contentService.load().then((result) => {
      if (result.ok) added.value = result.data
      isLoaded.value = true
    })
    return loading
  }

  const isHidden = (kind: ContentKind, id: string): boolean =>
    added.value.hidden.includes(`${kind}/${id}`)

  const { t } = i18n.global

  const toVideo = ({ id, series, ...rest }: BuiltInVideo): Video => ({
    ...rest,
    id,
    title: t(`videos.items.${id}.title`),
    note: t(`videos.items.${id}.note`),
    series: series ? t(`videos.series.${series}`) : '',
    link: `/films/${id}.mp4`,
    poster: `/films/${id}-720.webp`,
    preview: `/films/${id}-qisqa.mp4`,
  })

  /** Built-in entries as they are, also the hidden ones: the admin panel lists them. */
  const builtIn = computed(() => ({
    videos: ownVideos.map(toVideo),
    certificates: ownCertificates,
  }))

  const videos = computed<Video[]>(() => [
    ...added.value.videos,
    ...builtIn.value.videos.filter(({ id }) => !isHidden('videos', id)),
  ])

  /** The parts of a series together, the newest group first. */
  const videoGroups = computed(() => groupVideos(videos.value))

  const certificates = computed<Certificate[]>(() =>
    [
      ...added.value.certificates,
      ...builtIn.value.certificates.filter(({ id }) => !isHidden('certificates', id)),
    ].sort((a, b) => b.date.localeCompare(a.date)),
  )

  const keep = (result: ApiResult<SiteContent>): ApiResult<SiteContent> => {
    if (result.ok) added.value = result.data
    return result
  }

  const save = async (kind: ContentKind, entry: object): Promise<ApiResult<SiteContent>> =>
    keep(await contentService.save(kind, entry))

  const remove = async (kind: ContentKind, id: string): Promise<ApiResult<SiteContent>> =>
    keep(await contentService.remove(kind, id))

  const setHidden = (
    kind: Exclude<ContentKind, 'hidden'>,
    id: string,
    hidden: boolean,
  ): Promise<ApiResult<SiteContent>> => {
    const name = `${kind}/${id}`
    return hidden ? save('hidden', { id: name }) : remove('hidden', name)
  }

  return {
    added,
    isLoaded,
    builtIn,
    videos,
    videoGroups,
    certificates,
    load,
    isHidden,
    save,
    remove,
    setHidden,
  }
})
