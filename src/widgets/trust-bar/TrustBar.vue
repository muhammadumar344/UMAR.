<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { profile } from '@data/profile'
import { CountUp, ScrollReveal } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <section class="border-y border-line bg-base" :aria-label="t('a11y.atAGlance')">
    <div class="container-page py-12">
      <dl class="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
        <ScrollReveal
          v-for="(stat, index) in profile.stats"
          :key="stat.key"
          :delay="index * 80"
          :distance="18"
        >
          <dt class="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            <CountUp v-if="stat.value !== null" :to="stat.value" :suffix="stat.suffix" />
            <span v-else-if="stat.textKey">{{ t(`trust.${stat.textKey}`) }}</span>
          </dt>
          <dd class="mt-2 text-sm text-muted">{{ t(`trust.${stat.key}`) }}</dd>
        </ScrollReveal>
      </dl>
    </div>
  </section>
</template>
