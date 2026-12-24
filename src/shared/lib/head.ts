import { site } from '@shared/config'

interface HeadOptions {
  title: string
  description: string
  /** Absolute or root-relative path to the share image. */
  image?: string
  /** Canonical path, e.g. "/work/levelup". */
  path?: string
}

const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', value)
}

const setCanonical = (href: string): void => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')

  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }

  link.href = href
}

/**
 * Applies per-route document metadata (spec 37). Kept as a plain function
 * rather than a dependency — the app only needs a handful of tags.
 */
export const applyHead = ({ title, description, image, path }: HeadOptions): void => {
  document.title = title

  const shareImage = new URL(image ?? site.ogImage, site.url).href
  const canonical = `${site.url}${path ?? window.location.pathname}`

  setMeta('meta[name="description"]', 'name', 'description', description)

  setMeta('meta[property="og:title"]', 'property', 'og:title', title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', description)
  setMeta('meta[property="og:image"]', 'property', 'og:image', shareImage)
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonical)

  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', shareImage)

  setCanonical(canonical)
}
