<script setup lang="ts">
import type { RequestOption } from '@shared/types'
import { AppIcon } from '@shared/ui'

/**
 * Large tappable choice cards used by the first three steps. Rendered as real
 * radio inputs so keyboard and screen-reader behaviour comes for free.
 */
interface Props {
  options: RequestOption<string>[]
  modelValue: string | null
  name: string
  columns?: 1 | 2
  error?: string
}

withDefaults(defineProps<Props>(), { columns: 2 })

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <fieldset>
    <div
      class="grid gap-3"
      :class="columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1'"
      role="radiogroup"
      :aria-invalid="error ? true : undefined"
    >
      <label
        v-for="option in options"
        :key="option.value"
        class="group relative flex cursor-pointer items-start gap-4 rounded-xl border p-5 transition-all duration-200 ease-[var(--ease-out-soft)]"
        :class="
          modelValue === option.value
            ? 'border-accent bg-accent/[0.07]'
            : 'border-line bg-surface hover:border-line-strong'
        "
      >
        <input
          type="radio"
          :name="name"
          :value="option.value"
          :checked="modelValue === option.value"
          class="sr-only"
          @change="$emit('update:modelValue', option.value)"
        />

        <span
          class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors duration-200"
          :class="modelValue === option.value ? 'border-accent bg-accent' : 'border-line-strong'"
          aria-hidden="true"
        >
          <AppIcon v-if="modelValue === option.value" name="check" :size="12" class="text-white" />
        </span>

        <span class="flex flex-col gap-1">
          <span class="font-medium text-ink">{{ option.label }}</span>
          <span v-if="option.description" class="text-sm text-muted">
            {{ option.description }}
          </span>
        </span>
      </label>
    </div>

    <p v-if="error" class="mt-3 text-xs text-danger">{{ error }}</p>
  </fieldset>
</template>
