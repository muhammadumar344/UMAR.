<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGsap } from '@shared/lib/useGsap'
import { useIsMobile } from '@shared/lib/useMediaQuery'

/**
 * Decorative accent lines that drift through the page as you scroll.
 *
 * Behaviour:
 *   - invisible while the page sits at the top
 *   - once scrolling starts they emerge from behind the navbar and travel
 *     through the viewport, each at its own rate so the field has depth
 *   - gentle rotation and horizontal drift make them read as curving rather
 *     than sliding
 *
 * Constraints that keep it decorative rather than distracting:
 *   - `pointer-events: none` and `aria-hidden`, so it never blocks or is
 *     announced
 *   - sits below the navbar, menus, modals and toasts in the stacking order
 *   - `mix-blend-mode: screen` means the lines can only brighten what is
 *     behind them — they never darken or muddy text
 *   - transform-only animation, so scrolling never triggers layout
 *   - `useGsap` skips the whole setup under `prefers-reduced-motion`, and the
 *     resting state is fully transparent, so reduced-motion users see nothing
 */
interface LineConfig {
  id: string
  d: string
  /** Vertical travel across the full page scroll, in percent of the viewport. */
  from: number
  to: number
  /** Degrees of rotation across the same range. */
  rotate: number
  /** Horizontal drift in px. */
  drift: number
  /**
   * Edge lines run brighter than the two sweeps: they travel through empty
   * margin, while the sweeps cross the content column and must stay quiet
   * enough to never compete with body text.
   */
  opacity: number
  accent: 'primary' | 'soft'
}

const LINES: LineConfig[] = [
  {
    id: 'sweep-top',
    d: 'M -80 140 C 190 60, 430 230, 700 150 S 1060 70, 1120 190',
    from: -26,
    to: 62,
    rotate: 4,
    drift: -40,
    opacity: 0.38,
    accent: 'primary',
  },
  {
    id: 'sweep-mid',
    d: 'M -90 520 C 170 400, 390 590, 650 495 S 990 395, 1110 545',
    from: -14,
    to: 44,
    rotate: -3,
    drift: 55,
    opacity: 0.3,
    accent: 'primary',
  },
  {
    id: 'edge-left',
    d: 'M 70 -60 C 130 210, 30 430, 150 650 S 230 910, 150 1100',
    from: 18,
    to: -30,
    rotate: -5,
    drift: -26,
    opacity: 0.44,
    accent: 'soft',
  },
  {
    id: 'edge-right',
    d: 'M 940 -70 C 890 220, 1000 440, 910 665 S 830 930, 900 1110',
    from: 24,
    to: -36,
    rotate: 5,
    drift: 30,
    opacity: 0.46,
    accent: 'primary',
  },
]

const isMobile = useIsMobile()

/** Phones get the two sweeps only — fewer layers to composite. */
const lines = computed(() => (isMobile.value ? LINES.slice(0, 2) : LINES))

const root = ref<HTMLElement | null>(null)

useGsap(root, ({ gsap, self, ScrollTrigger }) => {
  const groups = self.selector?.('.glow-line')
  if (!groups || groups.length === 0) return

  // Fade the whole field in as soon as the page starts moving, so nothing is
  // on screen while the hero is at rest.
  gsap.fromTo(
    root.value,
    { autoAlpha: 0 },
    {
      autoAlpha: 1,
      ease: 'none',
      scrollTrigger: {
        // Numeric bounds against the window scroller. Measuring an element
        // here is unreliable: this overlay is `position: fixed`, and using
        // document.body as the trigger produced a range that never advanced.
        start: 0,
        end: 320,
        scrub: 0.8,
      },
    },
  )

  // Each line travels its own distance across the full length of the page.
  groups.forEach((group: Element, index: number) => {
    const config = lines.value[index]
    if (!config) return

    gsap.fromTo(
      group,
      { yPercent: config.from, rotate: 0, x: 0 },
      {
        yPercent: config.to,
        rotate: config.rotate,
        x: config.drift,
        ease: 'none',
        scrollTrigger: {
          start: 0,
          // Recomputed on refresh, so it survives content and route changes.
          end: () => ScrollTrigger.maxScroll(window),
          invalidateOnRefresh: true,
          // Staggered scrub smoothing gives the lines slightly different
          // inertia, which is what stops them moving as one rigid sheet.
          scrub: 0.7 + index * 0.35,
        },
      },
    )
  })
})
</script>

<template>
  <div ref="root" class="glow-lines" aria-hidden="true">
    <svg
      class="h-full w-full"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <defs>
        <!-- Soft ends so each line fades out instead of stopping abruptly. -->
        <linearGradient id="glow-line-primary" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4d7cfe" stop-opacity="0" />
          <stop offset="28%" stop-color="#4d7cfe" stop-opacity="0.85" />
          <stop offset="72%" stop-color="#4d7cfe" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#4d7cfe" stop-opacity="0" />
        </linearGradient>

        <linearGradient id="glow-line-soft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c3aed" stop-opacity="0" />
          <stop offset="35%" stop-color="#7c3aed" stop-opacity="0.7" />
          <stop offset="70%" stop-color="#4d7cfe" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#4d7cfe" stop-opacity="0" />
        </linearGradient>
      </defs>

      <g v-for="line in lines" :key="line.id" class="glow-line" :style="{ opacity: line.opacity }">
        <!-- Halo underneath, hairline on top: a glow without a blur filter. -->
        <path
          :d="line.d"
          :stroke="`url(#glow-line-${line.accent})`"
          stroke-width="6"
          stroke-linecap="round"
          opacity="0.14"
        />
        <path
          :d="line.d"
          :stroke="`url(#glow-line-${line.accent})`"
          stroke-width="1.15"
          stroke-linecap="round"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.glow-lines {
  position: fixed;
  inset: 0;
  z-index: 20; /* above page content, below navbar (40), menu (30) and overlays */
  pointer-events: none;
  opacity: 0; /* GSAP fades this in on first scroll */
  mix-blend-mode: screen;
  will-change: opacity;
}

.glow-line {
  will-change: transform;
  transform-origin: 50% 50%;
}

/* Desktop can afford a real bloom around the hairline. */
@media (width >= 1024px) {
  .glow-line {
    filter: drop-shadow(0 0 7px rgb(77 124 254 / 0.4));
  }
}

/*
 * Reduced motion: `useGsap` never runs, so the container keeps its resting
 * opacity of 0 and nothing appears at all.
 */
</style>
