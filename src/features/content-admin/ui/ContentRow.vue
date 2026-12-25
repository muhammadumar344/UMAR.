<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { BaseBadge, BaseButton } from '@shared/ui'

/**
 * One entry in the admin panel. What was added there can be changed and
 * removed. What comes with the site can only be hidden.
 */
interface Props {
  title: string
  details: string
  isBuiltIn: boolean
  isHidden?: boolean
  isBusy?: boolean
}

defineProps<Props>()

defineEmits<{ edit: []; remove: []; toggle: [] }>()

defineSlots<{ picture: () => unknown }>()

const { t } = useI18n()
</script>

<template>
  <li
    class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-line bg-surface p-3 transition-all duration-200 hover:border-line-strong sm:pr-4"
  >
    <span
      class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-base text-faint"
      :class="isHidden && 'opacity-40'"
    >
      <slot name="picture" />
    </span>

    <div class="min-w-0 flex-1 basis-40" :class="isHidden && 'opacity-60'">
      <p class="truncate font-medium text-ink">{{ title }}</p>
      <p class="mt-0.5 truncate text-sm text-muted">{{ details }}</p>
    </div>

    <BaseBadge v-if="isHidden" size="sm">{{ t('admin.content.hidden') }}</BaseBadge>

    <div class="flex w-full justify-end gap-1 sm:w-auto">
      <BaseButton
        v-if="isBuiltIn"
        variant="ghost"
        size="sm"
        :icon-left="isHidden ? 'eye' : 'eye-off'"
        :loading="isBusy"
        @click="$emit('toggle')"
      >
        {{ isHidden ? t('admin.content.show') : t('admin.content.hide') }}
      </BaseButton>
      <template v-else>
        <BaseButton variant="ghost" size="sm" icon-left="pencil" @click="$emit('edit')">
          {{ t('admin.content.edit') }}
        </BaseButton>
        <BaseButton variant="ghost" size="sm" icon-left="trash" @click="$emit('remove')">
          {{ t('admin.content.remove') }}
        </BaseButton>
      </template>
    </div>
  </li>
</template>
