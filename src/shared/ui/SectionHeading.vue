<script setup lang="ts">
import { useId } from 'vue'

interface Props {
  /** Small mono label above the title, e.g. "SELECTED WORK". */
  eyebrow?: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  /** Heading level. Page titles use 1, sections 2, subsections 3 (spec 37). */
  level?: 1 | 2 | 3
}

withDefaults(defineProps<Props>(), {
  align: 'left',
  level: 2,
})

/** Exposed so the parent <section> can point aria-labelledby at the heading. */
const headingId = useId()

defineExpose({ headingId })
</script>

<template>
  <div
    class="flex flex-col"
    :class="align === 'center' ? 'items-center text-center' : 'items-start'"
  >
    <p v-if="eyebrow" class="mb-4 font-mono text-xs tracking-[0.2em] text-faint uppercase">
      {{ eyebrow }}
    </p>

    <component
      :is="`h${level}`"
      :id="headingId"
      class="font-semibold text-balance text-ink"
      :class="level === 3 ? 'text-h3' : 'text-h2'"
    >
      {{ title }}
    </component>

    <p v-if="subtitle" class="text-lead mt-5 max-w-2xl text-pretty text-muted">
      {{ subtitle }}
    </p>

    <slot />
  </div>
</template>
