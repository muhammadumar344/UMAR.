<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { services } from '@data/services'
import { ServiceCard } from '@entities/service'
import { ScrollReveal, SectionHeading } from '@shared/ui'

interface Props {
  /** Hidden when the page above already introduces the section. */
  showHeading?: boolean
}

withDefaults(defineProps<Props>(), { showHeading: true })

const { t } = useI18n()
</script>

<template>
  <section class="border-t border-line py-(--spacing-section)" :aria-label="t('services.eyebrow')">
    <div class="container-page">
      <ScrollReveal v-if="showHeading">
        <SectionHeading
          :eyebrow="t('services.eyebrow')"
          :title="t('services.title')"
          :subtitle="t('services.subtitle')"
        />
      </ScrollReveal>

      <p v-if="services.length === 0" class="mt-12 text-muted">Services are being finalised.</p>

      <ul v-else class="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ScrollReveal
          v-for="(service, index) in services"
          :key="service.id"
          as="li"
          :delay="(index % 3) * 80"
        >
          <ServiceCard :service="service" :heading-level="showHeading ? 3 : 2" />
        </ScrollReveal>
      </ul>
    </div>
  </section>
</template>
