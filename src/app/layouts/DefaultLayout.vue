<script setup lang="ts">
import { NavBar } from '@widgets/navbar'
import { SiteFooter } from '@widgets/footer'
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-void">
    <NavBar />

    <main id="main" class="flex-1">
      <slot />
    </main>

    <SiteFooter />
  </div>
</template>
