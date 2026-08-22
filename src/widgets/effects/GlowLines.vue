<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGsap } from '@shared/lib/useGsap'
import { useIsMobile } from '@shared/lib/useMediaQuery'

/**
 * A neon-blue LED trail that runs the length of the page.
 *
 * Behaviour:
 *   - the trail starts at the very top of the document and stays anchored there
 *   - it snakes left and right down the page, crossing every section
 *   - it DRAWS as you scroll (stroke-dashoffset scrubbed against scroll
 *     progress), so the lit end travels down with you and reaches the footer
 *     exactly as the page bottoms out
 *   - a short, hot leading segment rides the front like the lit tip of an LED
 *     strip, and the whole trail breathes slowly so it reads as powered rather
 *     than painted on
 *
 * Depth model (unchanged and load-bearing): this layer is absolutely positioned
 * inside the layout at `z-index: 0`, while the layout lifts its content to
 * `z-index: 1`. Every opaque surface — cards, the trust bar, the marquee, the
 * footer — therefore occludes the trail passing behind it.
 *
 * `pointer-events: none` + `aria-hidden`, and `useGsap` skips the setup entirely
 * under `prefers-reduced-motion` (resting opacity is 0, so nothing shows).
 */
interface TrailConfig {
  id: string
  d: string
  width: number
  /** Length of the hot leading segment, as a share of the normalised path. */
  head: number
  opacity: number
  gradient: string
}

/**
 * Paths are authored in a 100 x 1000 box that is stretched to the full page
 * (`preserveAspectRatio="none"`), so x is effectively a percentage of the
 * viewport width and y a percentage of document height. Both start at y = 0.
 */
const TRAILS: TrailConfig[] = [
  {
    id: 'led-main',
    d: 'M 62 0 C 62 90, 18 150, 20 245 C 22 350, 82 380, 84 470 C 86 560, 16 600, 18 690 C 20 780, 78 810, 76 890 C 74 950, 50 975, 48 1000',
    width: 2,
    head: 5,
    opacity: 1,
    gradient: 'led-core',
  },
  {
    id: 'led-echo',
    d: 'M 36 0 C 36 100, 80 170, 78 270 C 76 370, 24 420, 26 520 C 28 620, 84 660, 82 750 C 80 840, 34 870, 32 950 C 31 980, 38 992, 38 1000',
    width: 1.2,
    head: 4,
    opacity: 0.45,
    gradient: 'led-echo',
  },
]

const isMobile = useIsMobile()

/** Phones get the single main trail — one less layer to composite. */
const trails = computed(() => (isMobile.value ? TRAILS.slice(0, 1) : TRAILS))

const root = ref<HTMLElement | null>(null)

useGsap(root, ({ gsap, self, ScrollTrigger }) => {
  const bodies = self.selector?.('.led-body') as SVGPathElement[] | undefined
  const heads = self.selector?.('.led-head') as SVGPathElement[] | undefined
  if (!bodies || bodies.length === 0) return

  // Fade the layer in once the page starts moving.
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
   * Scroll progress drives the draw. Paths carry `pathLength="1000"`, so the
   * dash maths is in normalised units and identical for every path regardless
   * of its real geometric length.
   */
  const drawn = { value: 0 }

  gsap.to(drawn, {
    value: 1000,
    ease: 'none',
    scrollTrigger: {
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      invalidateOnRefresh: true,
      scrub: 0.55,
    },
    onUpdate: () => {
      const length = drawn.value

      bodies.forEach((path) => {
        // Reveal [0, length] from the top.
        path.style.strokeDashoffset = String(1000 - length)
      })

      heads?.forEach((path, index) => {
        const config = trails.value[index]
        if (!config) return

        // Place the hot segment so it ends exactly at the drawn front.
        path.style.strokeDashoffset = String(config.head - length)
      })
    },
  })

  // Slow breathing pulse — the "powered" look, independent of scroll.
  gsap.to(self.selector?.('.led-glow') ?? [], {
    opacity: 0.55,
    duration: 2.4,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  })
})
</script>

<template>
  <div ref="root" class="glow-lines" aria-hidden="true">
    <svg
      class="h-full w-full"
      viewBox="0 0 100 1000"
      preserveAspectRatio="none"
      fill="none"
      shape-rendering="geometricPrecision"
    >
      <defs>
        <!-- Neon blue, brightest where the trail is freshly lit. -->
        <linearGradient id="led-core" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7aa2ff" stop-opacity="0.55" />
          <stop offset="45%" stop-color="#4d7cfe" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#2fe0ff" stop-opacity="1" />
        </linearGradient>

        <linearGradient id="led-echo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.5" />
          <stop offset="60%" stop-color="#4d7cfe" stop-opacity="0.8" />
          <stop offset="100%" stop-color="#2fe0ff" stop-opacity="0.9" />
        </linearGradient>
      </defs>

      <g v-for="trail in trails" :key="trail.id" :style="{ opacity: trail.opacity }">
        <!-- Wide soft bloom: the light this trail throws onto the section. -->
        <path
          class="led-body led-glow"
          :d="trail.d"
          :stroke="`url(#${trail.gradient})`"
          :stroke-width="trail.width * 7"
          stroke-linecap="round"
          opacity="0.2"
          :path-length.camel="1000"
          stroke-dasharray="1000 1000"
          stroke-dashoffset="1000"
          vector-effect="non-scaling-stroke"
        />

        <!-- The LED strip itself. -->
        <path
          class="led-body"
          :d="trail.d"
          :stroke="`url(#${trail.gradient})`"
          :stroke-width="trail.width"
          stroke-linecap="round"
          :path-length.camel="1000"
          stroke-dasharray="1000 1000"
          stroke-dashoffset="1000"
          vector-effect="non-scaling-stroke"
        />

        <!-- Hot leading segment: the lit tip travelling down with the scroll. -->
        <path
          class="led-head"
          :d="trail.d"
          stroke="#d8ecff"
          :stroke-width="trail.width * 1.5"
          stroke-linecap="round"
          :path-length.camel="1000"
          :stroke-dasharray="`${trail.head} 1000`"
          :stroke-dashoffset="trail.head"
          vector-effect="non-scaling-stroke"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.glow-lines {
  position: absolute;
  inset: 0;
  /*
   * Above the page background, below every piece of content. The layouts raise
   * their content to z-index 1, so opaque cards and sections fully hide the
   * trail passing behind them.
   */
  z-index: 0;
  pointer-events: none;
  opacity: 0; /* GSAP fades this in on first scroll */
}

/* The LED bloom. Kept off small screens, where it costs more than it adds. */
@media (width >= 1024px) {
  .led-body {
    filter: drop-shadow(0 0 6px rgb(77 124 254 / 0.55));
  }

  .led-head {
    filter: drop-shadow(0 0 7px rgb(120 220 255 / 0.95));
  }
}

/*
 * Reduced motion: `useGsap` never runs, so the container keeps its resting
 * opacity of 0 and nothing appears at all.
 */
</style>
