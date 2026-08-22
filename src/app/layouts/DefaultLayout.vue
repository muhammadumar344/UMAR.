<script setup lang="ts">
import { NavBar } from '@widgets/navbar'
import { SiteFooter } from '@widgets/footer'
import { GlowLines } from '@widgets/effects'

/**
 * The page background is painted on <body>, not here, so the GlowLines layer
 * (z-index 0) can sit above it. Content is lifted to z-index 1 so every opaque
 * surface — cards, the trust bar, the footer — occludes the trail behind it.
 *
 * GlowLines is absolutely positioned against this wrapper, which spans the full
 * document, so the trail can run from the top of the page down to the footer.
 */
</script>

<template>
  <div class="relative flex min-h-dvh flex-col">
    <GlowLines />

    <NavBar />

    <main id="main" class="relative z-[1] flex-1">
      <slot />
    </main>

    <SiteFooter class="relative z-[1]" />
  </div>
</template>
