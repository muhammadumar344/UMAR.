<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { pricingTiers } from '@data/pricing'
import { PricingCard } from '@entities/service'
import { ScrollReveal, SectionHeading } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <section class="border-t border-line py-(--spacing-section)" aria-labelledby="pricing-heading">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          id="pricing-heading"
          :eyebrow="t('pricing.eyebrow')"
          :title="t('pricing.title')"
          :subtitle="t('pricing.note')"
        />
      </ScrollReveal>

      <ul class="mt-14 grid gap-6 lg:grid-cols-3">
        <ScrollReveal
          v-for="(tier, index) in pricingTiers"
          :key="tier.id"
          as="li"
          :delay="index * 90"
        >
          <PricingCard :tier="tier" />
        </ScrollReveal>
      </ul>
    </div>
  </section>
</template>
