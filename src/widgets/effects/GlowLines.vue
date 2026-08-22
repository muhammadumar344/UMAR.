<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useGsap } from '@shared/lib/useGsap'
import { useIsMobile } from '@shared/lib/useMediaQuery'

/**
 * A neon-blue LED trail that runs the length of the page.
 *
 * Coordinate system: the SVG viewBox matches the layer's pixel size exactly
 * (`0 0 width height`), so nothing is scaled. That is deliberate — an earlier
 * version stretched a normalised viewBox and needed `vector-effect` to keep the
 * stroke even, but that moves dash calculations into screen space and silently
 * breaks `stroke-dasharray`, leaving the trail invisible. Working in real pixels
 * keeps the dash maths honest and the curve's wavelength constant on every page.
 *
 * Behaviour: anchored at the top of the document, snaking left/right downward,
 * and drawn by scroll. The lit end leads by one viewport so it rides the bottom
 * of the screen — drawing only as far as `scrollY` would park it against the top
 * edge and leave the screen you are looking at empty. It reaches the footer
 * exactly as the page bottoms out.
 *
 * Depth: absolute at `z-index: 0` inside the layout, whose content sits at
 * `z-index: 1` — so cards and other opaque surfaces fully occlude it.
 * Non-interactive, aria-hidden, and skipped under `prefers-reduced-motion`.
 */
interface TrailConfig {
  id: string
  /** Horizontal turning points, as a fraction of layer width. */
  left: number
  right: number
  /** Distance in px for one full left-right-left cycle. */
  wavelength: number
  /** Fraction of a half-wave to offset the start by, so trails don't mirror. */
  phase: number
  width: number
  /** Length of the hot leading segment, in px. */
  head: number
  opacity: number
  gradient: string
}

const TRAILS: TrailConfig[] = [
  {
    id: 'led-main',
    left: 0.17,
    right: 0.83,
    wavelength: 1150,
    phase: 0,
    width: 2,
    head: 130,
    opacity: 1,
    gradient: 'led-core',
  },
  {
    id: 'led-echo',
    left: 0.32,
    right: 0.7,
    wavelength: 1500,
    phase: 0.55,
    width: 1.2,
    head: 100,
    opacity: 0.4,
    gradient: 'led-echo',
  },
]

/** Where the lit end sits on screen, as a fraction of viewport height. */
const HEAD_SCREEN_POSITION = 0.62

const isMobile = useIsMobile()

/** Phones get the single main trail — one less layer to composite. */
const trails = computed(() => (isMobile.value ? TRAILS.slice(0, 1) : TRAILS))

const root = ref<HTMLElement | null>(null)
const size = ref({ width: 0, height: 0 })

/**
 * Builds a serpentine spanning exactly [0, height].
 *
 * The extent matters: the draw maths maps page pixels to path length, so a path
 * running past the bottom would put the lit head below the viewport. The final
 * segment is clamped, with its horizontal target interpolated so the curve eases
 * out instead of swinging fully across in a short vertical distance.
 */
const buildPath = (config: TrailConfig, width: number, height: number): string => {
  if (width <= 0 || height <= 0) return ''

  const half = config.wavelength / 2
  const leftX = width * config.left
  const rightX = width * config.right

  let fromX = leftX
  let toX = rightX
  let y = 0

  // Shortening the first segment shifts every later turn — that is the phase.
  let span = Math.max(half * (1 - config.phase), half * 0.2)

  let d = `M ${fromX.toFixed(1)} 0`

  while (y < height) {
    const nextY = Math.min(y + span, height)
    const reach = Math.min((nextY - y) / half, 1)
    const targetX = fromX + (toX - fromX) * reach

    const c1 = y + (nextY - y) * 0.42
    const c2 = y + (nextY - y) * 0.58

    d +=
      ` C ${fromX.toFixed(1)} ${c1.toFixed(1)},` +
      ` ${targetX.toFixed(1)} ${c2.toFixed(1)},` +
      ` ${targetX.toFixed(1)} ${nextY.toFixed(1)}`

    y = nextY
    fromX = targetX
    toX = toX === rightX ? leftX : rightX
    span = half
  }

  return d
}

const paths = computed(() =>
  trails.value.map((trail) => buildPath(trail, size.value.width, size.value.height)),
)

let observer: ResizeObserver | null = null

const measure = (): void => {
  const element = root.value
  if (!element) return

  size.value = { width: element.offsetWidth, height: element.offsetHeight }
}

onMounted(() => {
  measure()

  observer = new ResizeObserver(measure)
  if (root.value) observer.observe(root.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

useGsap(root, ({ gsap, self, ScrollTrigger }) => {
  const bodies = self.selector?.('.led-body') as SVGPathElement[] | undefined
  const heads = self.selector?.('.led-head') as SVGPathElement[] | undefined
  if (!bodies || bodies.length === 0) return

  gsap.fromTo(
    root.value,
    { autoAlpha: 0 },
    {
      autoAlpha: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 260, scrub: 0.6 },
    },
  )

  /**
   * `getTotalLength()` is comparatively expensive, so lengths are cached and
   * only recomputed when the geometry actually changes.
   */
  const lengths = new Map<SVGPathElement, number>()
  let cacheKey = ''
  let dashKey = ''

  const lengthOf = (path: SVGPathElement, key: string): number => {
    if (cacheKey !== key) {
      lengths.clear()
      cacheKey = key
    }

    let length = lengths.get(path)
    if (length === undefined) {
      length = path.getTotalLength()
      lengths.set(path, length)
    }

    return length
  }

  const progress = { value: 0 }

  gsap.to(progress, {
    value: 1,
    ease: 'none',
    scrollTrigger: {
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      invalidateOnRefresh: true,
      scrub: 0.55,
    },
    onUpdate: () => {
      const viewport = window.innerHeight
      const page = Math.max(size.value.height, viewport)
      const maxScroll = Math.max(page - viewport, 1)

      // Lead by most of a viewport so the lit end sits just below centre —
      // riding the exact bottom edge made it look like it was crawling there.
      const drawnPx = progress.value * maxScroll + viewport * HEAD_SCREEN_POSITION
      const fraction = Math.min(drawnPx / page, 1)
      const key = `${size.value.width}x${size.value.height}`

      // Only the offset changes per frame; the dash pattern is rewritten just
      // once per geometry change.
      const geometryChanged = key !== dashKey

      bodies.forEach((path) => {
        const total = lengthOf(path, key)
        if (geometryChanged) path.style.strokeDasharray = `${total} ${total}`
        path.style.strokeDashoffset = String(total * (1 - fraction))
      })

      heads?.forEach((path) => {
        // Each trail renders more than one head layer, so the element's index in
        // the selector result is not its trail index.
        const config = trails.value[Number(path.dataset['trail'] ?? -1)]
        if (!config) return

        const total = lengthOf(path, key)
        if (geometryChanged) path.style.strokeDasharray = `${config.head} ${total}`
        // Ends exactly at the drawn front.
        path.style.strokeDashoffset = String(config.head - total * fraction)
      })

      dashKey = key
    },
  })

  // Slow breathing pulse — the "powered" look, independent of scroll.
  gsap.to(self.selector?.('.led-glow') ?? [], {
    opacity: 0.5,
    duration: 2.4,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  })
})
</script>

<template>
  <div ref="root" class="glow-lines" aria-hidden="true">
    <!--
      Always rendered, never behind a v-if: the GSAP setup runs on mount and
      caches these path nodes. Gating the SVG on the measured size would leave
      the selector empty at that moment and the whole animation inert.
    -->
    <svg class="h-full w-full" :viewBox="`0 0 ${size.width || 1} ${size.height || 1}`" fill="none">
      <defs>
        <!-- Neon blue, brightest where the trail is freshly lit. -->
        <linearGradient id="led-core" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7aa2ff" stop-opacity="0.5" />
          <stop offset="45%" stop-color="#4d7cfe" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#2fe0ff" stop-opacity="1" />
        </linearGradient>

        <linearGradient id="led-echo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.45" />
          <stop offset="60%" stop-color="#4d7cfe" stop-opacity="0.8" />
          <stop offset="100%" stop-color="#2fe0ff" stop-opacity="0.85" />
        </linearGradient>
      </defs>

      <!--
        Every path starts `stroke-dasharray="0 100000"` — drawing nothing.
        Without a resting state in the markup the browser paints each path in
        full until GSAP's first onUpdate runs, which showed up on phones as a
        pale line down the page before the first scroll.
      -->
      <g v-for="(trail, index) in trails" :key="trail.id" :style="{ opacity: trail.opacity }">
        <!--
          The glow is three stacked strokes rather than a blur filter: a wide
          faint halo, a tighter brighter one, then the strip. Stacking composites
          for free, where a filter on a page-height SVG does not.
        -->
        <path
          class="led-body led-glow"
          :d="paths[index]"
          :stroke="`url(#${trail.gradient})`"
          :stroke-width="trail.width * 9"
          stroke-linecap="round"
          stroke-dasharray="0 100000"
          opacity="0.1"
        />

        <path
          class="led-body led-glow"
          :d="paths[index]"
          :stroke="`url(#${trail.gradient})`"
          :stroke-width="trail.width * 4"
          stroke-linecap="round"
          stroke-dasharray="0 100000"
          opacity="0.22"
        />

        <!-- The LED strip itself. -->
        <path
          class="led-body"
          :d="paths[index]"
          :stroke="`url(#${trail.gradient})`"
          :stroke-width="trail.width"
          stroke-linecap="round"
          stroke-dasharray="0 100000"
        />

        <!-- Hot leading segment: the lit tip travelling down with the scroll. -->
        <path
          class="led-head"
          :data-trail="index"
          :d="paths[index]"
          stroke="#9fd4ff"
          :stroke-width="trail.width * 5"
          stroke-linecap="round"
          stroke-dasharray="0 100000"
          opacity="0.3"
        />

        <path
          class="led-head"
          :data-trail="index"
          :d="paths[index]"
          stroke="#eaf6ff"
          :stroke-width="trail.width * 1.6"
          stroke-linecap="round"
          stroke-dasharray="0 100000"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.glow-lines {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0; /* GSAP fades this in on first scroll */
}

/*
 * No `filter: drop-shadow()` here, deliberately.
 *
 * This SVG spans the whole document, and a filter on it forces the browser to
 * re-rasterise a layer thousands of pixels tall on every scroll frame. Measured
 * on this page it cost ~80fps: 35fps with the filters, 115fps without. The glow
 * is built from stacked strokes instead, which composite for free.
 */
</style>
