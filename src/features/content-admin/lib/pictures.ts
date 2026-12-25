/**
 * Pictures leave the browser no larger than the site shows them. JPEG, because
 * every browser can write it. Redrawing also drops what a camera notes in the
 * file, such as the place where the photo was taken.
 */
const pack = (
  source: CanvasImageSource,
  width: number,
  height: number,
  longSide: number,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const scale = Math.min(1, longSide / Math.max(width, height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)

    const context = canvas.getContext('2d')
    if (!context) return reject(new Error('This browser cannot draw.'))

    // JPEG has no transparency: what is see-through would turn black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The picture came out empty.'))),
      'image/jpeg',
      0.86,
    )
  })

/** A photo or a scan. Fails when the browser cannot open the file. */
export const packPicture = async (file: Blob): Promise<Blob> => {
  const picture = await createImageBitmap(file)
  try {
    return await pack(picture, picture.width, picture.height, 1600)
  } finally {
    picture.close()
  }
}

/**
 * YouTube keeps a sharp cover of most videos. For the others it answers with a
 * tiny grey picture, and the usual cover stays.
 */
export const findSharpest = async (poster: string): Promise<string> => {
  const sharp = poster.replace(/\/[hm]qdefault\.jpg$/, '/maxresdefault.jpg')
  if (sharp === poster) return poster

  const picture = new Image()
  picture.src = sharp
  const isThere = await picture.decode().then(
    () => picture.naturalWidth > 320,
    () => false,
  )
  return isThere ? sharp : poster
}

/** The moment a film stands at. */
export const packFrame = async (film: HTMLVideoElement): Promise<Blob> => {
  if (film.seeking) {
    await new Promise((resolve) => film.addEventListener('seeked', resolve, { once: true }))
  }
  return pack(film, film.videoWidth, film.videoHeight, 1280)
}
