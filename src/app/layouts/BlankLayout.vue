<script setup lang="ts">
import { GlowLines } from '@widgets/effects'

/** Chrome-free shell for focused flows like the multi-step request form. */
</script>

<template>
  <div class="relative min-h-dvh">
    <GlowLines />

    <main id="main" class="relative z-[1]">
      <slot />
    </main>
  </div>
</template>
