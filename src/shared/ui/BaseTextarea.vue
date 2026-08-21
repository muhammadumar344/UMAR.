<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  label: string
  placeholder?: string
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  rows?: number
  /** Shows a live "used / limit" counter when set. */
  maxlength?: number
}

const props = withDefaults(defineProps<Props>(), {
  rows: 5,
  required: false,
})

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
    <div class="flex items-baseline justify-between gap-4">
      <label :for="fieldId" class="text-sm font-medium text-ink">
        {{ label }}
        <span v-if="required" class="text-accent" aria-hidden="true">*</span>
      </label>

      <span v-if="maxlength" class="font-mono text-[11px] text-faint" aria-hidden="true">
        {{ model.length }} / {{ maxlength }}
      </span>
    </div>

    <textarea
      :id="fieldId"
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :maxlength="maxlength"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="w-full resize-y rounded-xl border bg-base px-4 py-3 text-[15px] leading-relaxed text-ink transition-all duration-200 outline-none placeholder:text-faint disabled:cursor-not-allowed disabled:opacity-50"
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
