<script setup lang="ts">
import { computed, defineAsyncComponent, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { profile } from '@data/profile'
import { useSettingsStore } from '@shared/model/settings.store'
import { useLocalizedList } from '@shared/lib'
import { useIsMobile } from '@shared/lib/useMediaQuery'
import { useGsap } from '@shared/lib/useGsap'
import { EASE } from '@shared/lib/gsap'
import { AnimatedHeading, BaseBadge, BaseButton } from '@shared/ui'
import HeroFallback from './HeroFallback.vue'

/**
 * Hero (spec 10-12). The 3D scene is loaded only after the text has painted and
 * only when the device can actually run it, so it never blocks first render.
 */
/**
 * Deliberately NOT wrapped in <Suspense>.
 *
 * `defineAsyncComponent` handles its own loading and error states, and a
 * <Suspense> boundary inside a page breaks `<Transition mode="out-in">` route
 * transitions — the leaving page finishes but the next one never mounts.
 * The CSS fallback covers the load instead.
 */
const Hero3D = defineAsyncComponent({
  loader: () => import('./Hero3D.vue'),
  loadingComponent: HeroFallback,
  errorComponent: HeroFallback,
  delay: 0,
  timeout: 10000,
})

const { t } = useI18n()
const localizedList = useLocalizedList()

const settings = useSettingsStore()
const { is3dEnabled } = storeToRefs(settings)

/** Deferred one tick past mount so the hero copy paints first. */
const isMounted = ref(false)
onMounted(() => {
  window.requestAnimationFrame(() => {
    isMounted.value = true
  })
})

/**
 * Phones never run the WebGL scene: it is the single most expensive thing on
 * the page and the CSS fallback reads just as well at that size. Larger screens
 * still get the full 3D planet.
 */
const isMobile = useIsMobile()

const show3d = computed(() => isMounted.value && is3dEnabled.value && !isMobile.value)

const hero = ref<HTMLElement | null>(null)

/**
 * Two scroll behaviours, both scrubbed against scroll position rather than
 * fired on a trigger, so they track the wheel exactly:
 *
 *  1. the copy drifts up and fades as the hero leaves — a depth cue that makes
 *     the next section feel like it is sliding over the top
 *  2. the visual moves at a slower rate, which is the parallax
 */
useGsap(hero, ({ gsap, self }) => {
  const copy = self.selector?.('.hero-copy')
  const visual = self.selector?.('.hero-visual')

  if (copy?.length) {
    gsap.to(copy, {
      yPercent: -18,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: {
        trigger: hero.value,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
      },
    })
  }

  if (visual?.length) {
    gsap.to(visual, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero.value,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.9,
      },
    })
  }

  // Buttons and badge rise in after the headline lines finish.
  const entering = self.selector?.('.hero-enter')
  if (entering?.length) {
    gsap.from(entering, {
      y: 24,
      opacity: 0,
      duration: 0.8,
      ease: EASE.out,
      stagger: 0.12,
      delay: 0.55,
    })
  }
})

/** Lines and accent words are per-locale, so emphasis lands correctly in each. */
const headlineLines = computed(() => localizedList('hero.headline'))
const accentWords = computed(() => localizedList('hero.accentWords'))
</script>

<template>
  <section ref="hero" class="relative overflow-hidden" aria-labelledby="hero-heading">
    <!-- Ambient background wash -->
    <div
      class="pointer-events-none absolute inset-0 -z-10"
      aria-hidden="true"
      style="
        background:
          radial-gradient(60rem 40rem at 78% 18%, rgba(77, 124, 254, 0.12), transparent 60%),
          radial-gradient(45rem 32rem at 12% 82%, rgba(124, 58, 237, 0.08), transparent 62%);
      "
    />

    <!--
      Full-bleed visual layer. With WebGL the star field spans the whole hero and
      the planet is offset right in 3D space so it never sits behind the
      headline. Without it, phones get the ambient variant (no planet at all —
      the copy carries the hero) and larger screens get the CSS planet.
    -->
    <div class="hero-visual pointer-events-none absolute inset-0">
      <Hero3D v-if="show3d" />
      <HeroFallback v-else :variant="isMobile ? 'ambient' : 'planet'" />
    </div>

    <div
      class="container-page relative grid min-h-dvh items-center gap-12 pt-28 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pt-24 lg:pb-0"
    >
      <!-- Copy -->
      <div class="hero-copy flex flex-col items-start">
        <RouterLink to="/start-project" class="hero-enter mb-8 rounded-full">
          <BaseBadge tone="positive" dot pulse>
            {{ t(`hero.${profile.availability}`) }}
          </BaseBadge>
        </RouterLink>

        <AnimatedHeading
          id="hero-heading"
          :level="1"
          :lines="headlineLines"
          :accent-words="accentWords"
          immediate
          class="text-display font-semibold text-ink"
        />

        <p class="hero-enter text-lead mt-8 max-w-xl text-pretty text-muted">
          {{ t('hero.subtext') }}
        </p>

        <div class="hero-enter mt-10 flex flex-wrap items-center gap-4">
          <BaseButton to="/work" size="lg" arrow>{{ t('common.viewMyWork') }}</BaseButton>
          <BaseButton to="/start-project" size="lg" variant="secondary" arrow="diagonal">
            {{ t('common.startProject') }}
          </BaseButton>
        </div>
      </div>

      <!--
        Desktop-only spacer: keeps the copy out of the right half where the
        planet sits. Phones have no planet, so the copy uses the full width and
        starts higher up the screen.
      -->
      <div class="hidden lg:block lg:h-[78vh]" aria-hidden="true" />
    </div>
  </section>
</template>
