<script setup lang="ts">
import { ref } from 'vue'
import { AppIcon } from '@shared/ui'

/** Chooses one file: a place to drop it on, or with `compact` only a button. */
interface Props {
  label: string
  accept: string
  icon: string
  hint?: string
  error?: string
  compact?: boolean
}

defineProps<Props>()

const emit = defineEmits<{ pick: [file: File] }>()

const isOver = ref(false)

const take = (files: FileList | null | undefined): void => {
  isOver.value = false
  const file = files?.[0]
  if (file) emit('pick', file)
}

const change = (event: Event): void => {
  const input = event.target as HTMLInputElement
  take(input.files)
  // Otherwise choosing the same file again would do nothing.
  input.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <label
      class="flex cursor-pointer items-center transition-all duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
      :class="[
        compact
          ? 'min-h-9 justify-center gap-2 rounded-full border border-line bg-elevated px-4 py-1.5 text-center hover:border-line-strong'
          : 'flex-1 flex-col justify-center gap-3 rounded-xl border border-dashed bg-base px-5 py-9 text-center hover:border-accent',
        !compact && (isOver ? 'border-accent' : error ? 'border-danger' : 'border-line-strong'),
      ]"
      @dragover.prevent="isOver = true"
      @dragleave="isOver = false"
      @drop.prevent="take($event.dataTransfer?.files)"
    >
      <input type="file" class="sr-only" :accept="accept" @change="change" />
      <AppIcon
        :name="icon"
        :size="compact ? 15 : 22"
        class="shrink-0"
        :class="!compact && 'text-accent'"
      />
      <span class="text-sm font-medium text-ink">{{ label }}</span>
      <span v-if="hint && !compact" class="text-xs leading-relaxed text-pretty text-faint">
        {{ hint }}
      </span>
    </label>

    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>
