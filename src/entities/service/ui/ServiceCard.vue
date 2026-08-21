<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { Service } from '@shared/types'
import { useLocalizedList } from '@shared/lib'
import { AppIcon } from '@shared/ui'

interface Props {
  service: Service
  /** h3 under a section heading, h2 when the section heading is hidden. */
  headingLevel?: 2 | 3
}

const props = withDefaults(defineProps<Props>(), { headingLevel: 3 })

const { t } = useI18n()
const localizedList = useLocalizedList()

const title = computed(() => t(`services.items.${props.service.id}.title`))
const description = computed(() => t(`services.items.${props.service.id}.description`))
const deliverables = computed(() =>
  localizedList(`services.items.${props.service.id}.deliverables`),
)
const price = computed(() => `${t('services.from')} $${props.service.startingPriceUsd}`)
</script>

<template>
  <RouterLink
    to="/start-project"
    class="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-8 transition-all duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:border-accent/40"
    :aria-label="t('a11y.startProjectFor', { title })"
  >
    <!-- Gradient wash appears on hover (spec 21) -->
    <span
      class="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/[0.1] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      aria-hidden="true"
    />

    <div
      class="relative grid h-12 w-12 place-items-center rounded-xl border border-line bg-elevated text-accent transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:rotate-6"
    >
      <AppIcon :name="service.icon" :size="22" />
    </div>

    <component :is="`h${headingLevel}`" class="relative mt-6 text-xl font-semibold text-ink">
      {{ title }}
    </component>

    <p class="relative mt-3 text-sm leading-relaxed text-pretty text-muted">{{ description }}</p>

    <ul class="relative mt-6 flex flex-col gap-2">
      <li
        v-for="item in deliverables"
        :key="item"
        class="flex items-start gap-2.5 text-sm text-muted"
      >
        <AppIcon name="check" :size="15" class="mt-0.5 shrink-0 text-accent" />
        {{ item }}
      </li>
    </ul>

    <div class="relative mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
      <span class="text-sm font-medium text-ink">{{ price }}</span>

      <span
        class="flex items-center gap-1.5 text-sm text-muted transition-all duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 group-hover:text-accent"
      >
        {{ t('common.startProject') }}
        <AppIcon name="arrow-right" :size="15" />
      </span>
    </div>
  </RouterLink>
</template>
