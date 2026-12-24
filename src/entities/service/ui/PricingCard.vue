<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PricingTier } from '@shared/types'
import { useLocalizedList } from '@shared/lib'
import { AppIcon, BaseBadge, BaseButton } from '@shared/ui'

interface Props {
  tier: PricingTier
}

const props = defineProps<Props>()

const { t } = useI18n()
const localizedList = useLocalizedList()

const name = computed(() => t(`pricing.tiers.${props.tier.id}.name`))
const tagline = computed(() => t(`pricing.tiers.${props.tier.id}.tagline`))
const features = computed(() => localizedList(`pricing.tiers.${props.tier.id}.features`))

/** A null price means the tier is quoted individually. */
const isQuoted = computed(() => props.tier.priceUsd === null)
const price = computed(() =>
  isQuoted.value ? t('pricing.letsDiscuss') : `$${props.tier.priceUsd}`,
)
</script>

<template>
  <div
    class="relative flex h-full flex-col rounded-2xl border p-8 transition-all duration-300 ease-[var(--ease-out-soft)]"
    :class="
      tier.highlighted
        ? 'border-accent/45 bg-gradient-to-b from-accent/[0.07] to-surface'
        : 'border-line bg-surface hover:border-line-strong'
    "
  >
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h3 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">{{ name }}</h3>
      <BaseBadge v-if="tier.highlighted" tone="accent" size="sm">
        {{ t('pricing.mostChosen') }}
      </BaseBadge>
    </div>

    <p class="mt-5 flex items-baseline gap-2">
      <span v-if="!isQuoted" class="text-sm text-muted">{{ t('services.from') }}</span>
      <span class="text-4xl font-semibold tracking-tight text-ink">{{ price }}</span>
    </p>

    <p class="mt-3 text-sm text-muted">{{ tagline }}</p>

    <ul class="mt-8 flex flex-1 flex-col gap-3">
      <li
        v-for="feature in features"
        :key="feature"
        class="flex items-start gap-2.5 text-sm text-muted"
      >
        <AppIcon name="check" :size="15" class="mt-0.5 shrink-0 text-accent" />
        {{ feature }}
      </li>
    </ul>

    <div class="mt-8">
      <BaseButton
        to="/start-project"
        :variant="tier.highlighted ? 'primary' : 'secondary'"
        arrow
        block
      >
        {{ t('common.getQuote') }}
      </BaseButton>
    </div>
  </div>
</template>
