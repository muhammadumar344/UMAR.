import type { RouteLocationRaw } from 'vue-router'

/**
 * A video opens on top of the list as `/videos?v=<id>`. So it has an address of
 * its own to send to someone, and "back" closes it.
 */
export const videoRoute = (id: string): RouteLocationRaw => ({ path: '/videos', query: { v: id } })
