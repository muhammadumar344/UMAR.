/** The widths a cover in `public/projects` is kept in besides the full one. */
export const COVER_WIDTHS = [320, 800, 1280]

const FULL_WIDTH = 1800

/**
 * The `srcset` of a project cover, so that a small thumbnail does not load the
 * picture of a whole screen. A cover from somewhere else comes in one size only.
 */
export const coverSources = (src: string): string | undefined => {
  if (!/^\/projects\/[^/]+\/cover\.webp$/.test(src)) return undefined

  const smaller = COVER_WIDTHS.map(
    (width) => `${src.replace('cover.webp', `cover-${width}.webp`)} ${width}w`,
  )
  return [...smaller, `${src} ${FULL_WIDTH}w`].join(', ')
}
