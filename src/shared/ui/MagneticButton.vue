<script setup lang="ts">
import { ref } from 'vue'
import { useMagnetic } from '@shared/lib/useMagnetic'
import BaseButton from './BaseButton.vue'
import type { ButtonSize, ButtonVariant } from './BaseButton.vue'
import type { RouteLocationRaw } from 'vue-router'

interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  to?: RouteLocationRaw
  href?: string
  arrow?: boolean | 'diagonal'
  iconLeft?: string
  /** Pointer pull, as a fraction of the cursor offset. Keep it subtle. */
  strength?: number
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'lg',
  strength: 0.25,
})

const wrapper = ref<HTMLElement | null>(null)
const { x, y } = useMagnetic(wrapper, { strength: props.strength })
</script>

<template>
  <div
    ref="wrapper"
    class="inline-block will-change-transform"
    :style="{
      transform: `translate3d(${x}px, ${y}px, 0)`,
      transition: 'transform 350ms var(--ease-out-soft)',
    }"
  >
    <BaseButton
      :variant="variant"
      :size="size"
      :to="to"
      :href="href"
      :arrow="arrow"
      :icon-left="iconLeft"
    >
      <slot />
    </BaseButton>
  </div>
</template>
