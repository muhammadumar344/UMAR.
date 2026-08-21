<script setup lang="ts">
export type BadgeTone = 'neutral' | 'accent' | 'positive' | 'warning' | 'danger'

interface Props {
  tone?: BadgeTone
  /** Leading status dot, optionally pulsing (spec 48). */
  dot?: boolean
  pulse?: boolean
  size?: 'sm' | 'md'
}

withDefaults(defineProps<Props>(), {
  tone: 'neutral',
  size: 'md',
})

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'border-line bg-white/[0.03] text-muted',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  positive: 'border-positive/30 bg-positive/10 text-positive',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
}

const dotClasses: Record<BadgeTone, string> = {
  neutral: 'bg-muted',
  accent: 'bg-accent',
  positive: 'bg-positive',
  warning: 'bg-warning',
  danger: 'bg-danger',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-2 rounded-full border font-medium whitespace-nowrap"
    :class="[toneClasses[tone], size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs']"
  >
    <span v-if="dot" class="relative flex h-1.5 w-1.5">
      <span
        v-if="pulse"
        class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
        :class="dotClasses[tone]"
      />
      <span class="relative inline-flex h-1.5 w-1.5 rounded-full" :class="dotClasses[tone]" />
    </span>
    <slot />
  </span>
</template>
