<script setup lang="ts">
/**
 * TEMPORARY — scaffolding for routes whose real content lands in a later phase.
 */
interface Props {
  title: string
  subtitle?: string
  /** Which build phase replaces this placeholder. */
  phase: string
}

defineProps<Props>()
</script>

<template>
  <section class="container-page flex min-h-[70vh] flex-col justify-center py-32">
    <p class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">{{ phase }}</p>

    <h1 class="text-h2 font-semibold text-balance text-ink">{{ title }}</h1>

    <p v-if="subtitle" class="text-lead mt-6 max-w-xl text-muted">{{ subtitle }}</p>

    <slot />
  </section>
</template>
