<script setup lang="ts">
interface Props {
  name: string
  /** Muted styling for tags stacked inside a card. */
  subtle?: boolean
}

withDefaults(defineProps<Props>(), { subtle: false })
</script>

<template>
  <span
    class="inline-flex items-center rounded-md border px-2 py-1 font-mono text-[11px] tracking-wide whitespace-nowrap transition-colors duration-200"
    :class="
      subtle
        ? 'border-transparent bg-white/[0.04] text-faint'
        : 'border-line bg-white/[0.03] text-muted hover:border-line-strong hover:text-ink'
    "
  >
    {{ name }}
  </span>
</template>
