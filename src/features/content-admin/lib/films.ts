import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
  type ConversionOptions,
} from 'mediabunny'

/**
 * Makes a film light enough for a web page, in the browser of whoever adds it.
 * A phone writes up to 100 MB a minute, visitors on mobile data get about ten.
 *
 * Imported only when a film is saved: visitors never download this.
 */

const LONG_SIDE = 1280
const FRAME_RATE = 30
const BITRATE = 1_400_000
/** Lighter than this already: another round would only cost quality. */
const LIGHT = 2_000_000

/** The silent seconds a card plays under a resting pointer. */
const TASTE = { seconds: 4, longSide: 640, frameRate: 24, bitrate: 420_000 }

/** Encoders take even numbers only. */
const even = (value: number): number => 2 * Math.round(value / 2)

const open = (file: Blob): Input =>
  new Input({ formats: ALL_FORMATS, source: new BlobSource(file) })

/** The film as MP4, or null when this browser would lose the picture or the sound. */
const convert = async (
  input: Input,
  options: Omit<ConversionOptions, 'input' | 'output'>,
  onProgress?: (share: number) => void,
): Promise<Blob | null> => {
  const target = new BufferTarget()
  const conversion = await Conversion.init({
    ...options,
    input,
    // The index stands first, so that the film starts before it is all there.
    output: new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target }),
    tracks: 'primary',
    // Drops what the camera notes in the file, such as the place.
    tags: {},
    showWarnings: false,
  })

  const isWhole = conversion.discardedTracks.every(({ reason }) => reason === 'discarded_by_user')
  if (!conversion.isValid || !isWhole) return null

  if (onProgress) conversion.onProgress = onProgress
  await conversion.execute()

  return target.buffer ? new Blob([target.buffer], { type: 'video/mp4' }) : null
}

/** Null when the browser cannot do it: then the file goes up as it is. */
export const shrinkFilm = async (
  file: Blob,
  onProgress: (share: number) => void,
): Promise<Blob | null> => {
  const input = open(file)
  const picture = await input.getPrimaryVideoTrack()
  if (!picture) return null

  const [codec, width, height, { averageBitrate, averagePacketRate }] = await Promise.all([
    picture.getCodec(),
    picture.getDisplayWidth(),
    picture.getDisplayHeight(),
    picture.computePacketStats(300),
  ])
  const sound = await input.getPrimaryAudioTrack()
  const soundCodec = await sound?.getCodec()

  const scale = Math.min(1, LONG_SIDE / Math.max(width, height))
  const isFit = codec === 'avc' && scale === 1 && averageBitrate < LIGHT

  return convert(
    input,
    {
      ...(!isFit && {
        video: {
          width: even(width * scale),
          height: even(height * scale),
          fit: 'fill',
          codec: 'avc',
          quality: new Quality({ bitrate: BITRATE }),
          keyFrameInterval: 2,
          forceTranscode: true,
          ...(averagePacketRate > FRAME_RATE + 1 && { frameRate: FRAME_RATE }),
        },
      }),
      ...(sound && soundCodec !== 'aac' && { audio: { codec: 'aac' } }),
    },
    onProgress,
  )
}

/** A few silent seconds, beginning at the moment chosen for the cover. */
export const cutTaste = async (file: Blob, from: number): Promise<Blob | null> => {
  const input = open(file)
  const picture = await input.getPrimaryVideoTrack()
  if (!picture) return null

  const [width, height, length] = await Promise.all([
    picture.getDisplayWidth(),
    picture.getDisplayHeight(),
    picture.computeDuration(),
  ])
  const scale = Math.min(1, TASTE.longSide / Math.max(width, height))
  const start = Math.max(0, Math.min(from, length - TASTE.seconds))

  return convert(input, {
    trim: { start, end: Math.min(length, start + TASTE.seconds) },
    audio: { discard: true },
    video: {
      width: even(width * scale),
      height: even(height * scale),
      fit: 'fill',
      codec: 'avc',
      quality: new Quality({ bitrate: TASTE.bitrate }),
      frameRate: TASTE.frameRate,
      keyFrameInterval: TASTE.seconds,
      forceTranscode: true,
    },
  })
}
