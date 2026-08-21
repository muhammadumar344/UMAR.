<script setup lang="ts">
interface Props {
  /** Adds the hover lift + border/glow treatment (spec 46). */
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  as?: 'div' | 'article' | 'li' | 'section'
}

withDefaults(defineProps<Props>(), {
  padding: 'md',
  as: 'div',
})

const paddingClasses: Record<NonNullable<Props['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8 md:p-10',
}
</script>

<template>
  <component
    :is="as"
    class="relative overflow-hidden rounded-2xl border border-line bg-surface transition-all duration-300 ease-[var(--ease-out-soft)]"
    :class="[
      paddingClasses[padding],
      interactive &&
        'hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)]',
    ]"
  >
    <slot />
  </component>
</template>
