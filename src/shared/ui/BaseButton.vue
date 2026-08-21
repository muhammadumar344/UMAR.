<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import AppIcon from './AppIcon.vue'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Renders a RouterLink when set. */
  to?: RouteLocationRaw
  /** Renders an anchor when set. External links get rel/target automatically. */
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  /** Trailing arrow that slides on hover (spec 6). */
  arrow?: boolean | 'diagonal'
  iconLeft?: string
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  arrow: false,
})

defineEmits<{ click: [event: MouseEvent] }>()

const isDisabled = computed(() => props.disabled || props.loading)
const isExternal = computed(() => props.href?.startsWith('http') ?? false)

const component = computed(() => {
  if (props.to && !isDisabled.value) return RouterLink
  if (props.href && !isDisabled.value) return 'a'
  return 'button'
})

/**
 * Only the attributes valid for the resolved element are bound, so a
 * RouterLink never receives `type` and a button never receives `href`.
 */
const attributes = computed(() => {
  if (component.value === RouterLink) return { to: props.to }

  if (component.value === 'a') {
    return {
      href: props.href,
      ...(isExternal.value ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
    }
  }

  return { type: props.type, disabled: isDisabled.value }
})

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent/90 hover:shadow-[0_0_28px_-4px_var(--color-accent)] active:scale-[0.98]',
  secondary:
    'bg-elevated text-ink border border-line hover:border-line-strong hover:bg-surface active:scale-[0.98]',
  outline:
    'border border-line-strong text-ink hover:border-accent hover:text-accent active:scale-[0.98]',
  ghost: 'text-muted hover:text-ink hover:bg-white/5',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-7 text-base gap-2.5',
}

const arrowIcon = computed(() => (props.arrow === 'diagonal' ? 'arrow-up-right' : 'arrow-right'))
</script>

<template>
  <component
    :is="component"
    v-bind="attributes"
    :aria-busy="loading || undefined"
    :aria-disabled="isDisabled || undefined"
    class="group relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-all duration-200 ease-[var(--ease-out-soft)]"
    :class="[
      variantClasses[variant],
      sizeClasses[size],
      block && 'w-full',
      isDisabled && 'pointer-events-none opacity-50',
    ]"
    @click="$emit('click', $event)"
  >
    <AppIcon v-if="loading" name="loader" :size="16" class="animate-spin" />
    <AppIcon v-else-if="iconLeft" :name="iconLeft" :size="16" />

    <span><slot /></span>

    <!-- Arrow drifts on hover; the group-hover transform is the whole effect. -->
    <AppIcon
      v-if="arrow"
      :name="arrowIcon"
      :size="16"
      class="transition-transform duration-200 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5"
      :class="arrow === 'diagonal' && 'group-hover:-translate-y-0.5'"
    />
  </component>
</template>
