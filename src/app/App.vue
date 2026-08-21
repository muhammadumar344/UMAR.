<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useUiStore } from '@shared/model/ui.store'
import { registerGsap, ScrollTrigger } from '@shared/lib/gsap'
import { scheduleScrollTriggerRefresh } from '@shared/lib/useGsap'
import ToastHost from '@shared/ui/ToastHost.vue'
import { CursorFollower, GlowLines, NoiseOverlay } from '@widgets/effects'
import { LoadingScreen } from '@widgets/loading-screen'
import DefaultLayout from './layouts/DefaultLayout.vue'
import BlankLayout from './layouts/BlankLayout.vue'
import RouterPage from './RouterPage.vue'

/**
 * App shell. Routes opt out of the navbar/footer chrome with
 * `meta.layout: 'blank'` — used by focused flows like the request form.
 *
 * The two layouts are separate branches rather than a dynamic `<component :is>`
 * so the page Transition inside RouterPage keeps a stable instance across
 * navigations (see RouterPage.vue).
 */
const { t } = useI18n()
const route = useRoute()

const isBlankLayout = computed(() => route.meta.layout === 'blank')

const { isAppLoading } = storeToRefs(useUiStore())

onMounted(() => {
  registerGsap()
  scheduleScrollTriggerRefresh()
})

// The loading overlay unmounting changes layout, so re-measure once it goes.
watch(isAppLoading, (loading) => {
  if (loading) return
  window.requestAnimationFrame(() => ScrollTrigger.refresh())
})
</script>

<template>
  <a class="sr-focusable" href="#main">{{ t('a11y.skipToContent') }}</a>

  <LoadingScreen />

  <BlankLayout v-if="isBlankLayout">
    <RouterPage />
  </BlankLayout>

  <DefaultLayout v-else>
    <RouterPage />
  </DefaultLayout>

  <GlowLines />
  <NoiseOverlay />
  <CursorFollower />
  <ToastHost />
</template>
