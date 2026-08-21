<script setup lang="ts">
interface Props {
  padding?: 'sm' | 'md' | 'lg'
  as?: 'div' | 'article' | 'aside'
}

withDefaults(defineProps<Props>(), {
  padding: 'md',
  as: 'div',
})

const paddingClasses: Record<NonNullable<Props['padding']>, string> = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8 md:p-10',
}
</script>

<template>
  <component
    :is="as"
    class="relative overflow-hidden rounded-2xl border border-line bg-white/[0.03] backdrop-blur-xl"
    :class="paddingClasses[padding]"
  >
    <slot />
  </component>
</template>
