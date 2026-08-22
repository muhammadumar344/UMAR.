<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  label: string
  type?: 'text' | 'email' | 'url' | 'tel' | 'password'
  placeholder?: string
  /** Validation message. Its presence is what puts the field in the error state. */
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  autocomplete?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  required: false,
})

const model = defineModel<string>({ default: '' })

const inputId = useId()
const errorId = `${inputId}-error`
const hintId = `${inputId}-hint`

const describedBy = computed(() => {
  const ids = [props.error ? errorId : null, props.hint ? hintId : null].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <label :for="inputId" class="text-sm font-medium text-ink">
      {{ label }}
      <span v-if="required" class="text-accent" aria-hidden="true">*</span>
    </label>

    <input
      :id="inputId"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :autocomplete="autocomplete"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="h-12 w-full rounded-xl border bg-base px-4 text-[15px] text-ink transition-all duration-200 outline-none placeholder:text-faint disabled:cursor-not-allowed disabled:opacity-50"
      :class="
        error
          ? 'border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgb(239_68_68/0.15)]'
          : 'border-line focus:border-accent focus:shadow-[0_0_0_3px_rgb(77_124_254/0.15)]'
      "
    />

    <p v-if="error" :id="errorId" class="text-xs text-danger">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="text-xs text-faint">{{ hint }}</p>
  </div>
</template>
