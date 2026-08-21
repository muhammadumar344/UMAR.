<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ProjectCategory } from '@shared/types'

interface Props {
  categories: (ProjectCategory | 'all')[]
  active: ProjectCategory | 'all'
  counts?: Record<string, number>
}

defineProps<Props>()

defineEmits<{ change: [category: ProjectCategory | 'all'] }>()

const { t } = useI18n()

const labelFor = (category: string): string =>
  category === 'all' ? t('work.allWork') : t(`project.category.${category}`)
</script>

<template>
  <div class="flex flex-wrap gap-2" role="group" :aria-label="t('a11y.filterByCategory')">
    <button
      v-for="category in categories"
      :key="category"
      type="button"
      class="rounded-full border px-4 py-2 text-sm transition-all duration-200"
      :class="
        active === category
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-line text-muted hover:border-line-strong hover:text-ink'
      "
      :aria-pressed="active === category"
      @click="$emit('change', category)"
    >
      {{ labelFor(category) }}
      <span v-if="counts?.[category] !== undefined" class="ml-1.5 text-xs opacity-60">
        {{ counts[category] }}
      </span>
    </button>
  </div>
</template>
