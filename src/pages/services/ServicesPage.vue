<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ServicesSection } from '@widgets/services-section'
import { PricingSection } from '@widgets/pricing-section'
import { ScrollReveal, SectionHeading } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <div class="pt-32">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          :level="1"
          :eyebrow="t('services.eyebrow')"
          :title="t('services.pageTitle')"
          :subtitle="t('services.pageSubtitle')"
        />
      </ScrollReveal>
    </div>

    <!-- Sections below carry their own h2 headings. -->
    <ServicesSection :show-heading="false" />
    <PricingSection />
  </div>
</template>
