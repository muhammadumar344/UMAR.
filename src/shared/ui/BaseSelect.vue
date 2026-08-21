<script setup lang="ts">
import { computed, useId } from 'vue'
import AppIcon from './AppIcon.vue'

export interface SelectOption {
  value: string
  label: string
}

interface Props {
  label: string
  options: SelectOption[]
  placeholder?: string
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), { required: false })

const model = defineModel<string>({ default: '' })

const fieldId = useId()
const errorId = `${fieldId}-error`
const hintId = `${fieldId}-hint`

const describedBy = computed(() => {
  const ids = [props.error ? errorId : null, props.hint ? hintId : null].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <label :for="fieldId" class="text-sm font-medium text-ink">
      {{ label }}
      <span v-if="required" class="text-accent" aria-hidden="true">*</span>
    </label>

    <!-- Native select keeps mobile pickers and keyboard behaviour intact. -->
    <div class="relative">
      <select
        :id="fieldId"
        v-model="model"
        :required="required"
        :disabled="disabled"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
        class="h-12 w-full appearance-none rounded-xl border bg-base px-4 pr-11 text-[15px] text-ink transition-all duration-200 outline-none disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          error
            ? 'border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgb(239_68_68/0.15)]'
            : 'border-line focus:border-accent focus:shadow-[0_0_0_3px_rgb(77_124_254/0.15)]',
          model === '' && 'text-faint',
        ]"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>

      <AppIcon
        name="chevron-down"
        :size="18"
        class="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted"
      />
    </div>

    <p v-if="error" :id="errorId" class="text-xs text-danger">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="text-xs text-faint">{{ hint }}</p>
  </div>
</template>
