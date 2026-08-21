<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useSettingsStore } from '@shared/model/settings.store'
import { gsap, registerGsap, ScrollTrigger } from '@shared/lib/gsap'

/**
 * The routed page and its entry animation (spec 32).
 *
 * Deliberately NOT using `<Transition mode="out-in">`. That mode holds the
 * pending "enter" in the transition's internal state while the old page leaves,
 * and any re-render of the surrounding tree during that window drops it — the
 * old page unmounts and the new one never appears. It is a real failure mode
 * here, not a theoretical one.
 *
 * Animating the container on route change instead is fully deterministic:
 * the page is always mounted by Vue as normal, and GSAP just fades it in.
 */
const route = useRoute()
const settings = useSettingsStore()

const container = ref<HTMLElement | null>(null)

watch(
  () => route.path,
  () => {
    if (settings.prefersReducedMotion) return

    const element = container.value
    if (!element) return

    registerGsap()

    gsap.fromTo(
      element,
      { autoAlpha: 0, y: 14 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.38,
        ease: 'power2.out',
        // Positions moved, so scroll-driven animations must re-measure.
        onComplete: () => ScrollTrigger.refresh(),
      },
    )
  },
)
</script>

<template>
  <div ref="container">
    <RouterView />
  </div>
</template>
