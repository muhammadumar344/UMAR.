<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { CertificateGrid } from '@entities/certificate'
import { useContentStore } from '@entities/content'
import { BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

/** The newest certificates on the home page. All of them are on /resume. */
const { t } = useI18n()
const content = useContentStore()
const { certificates } = storeToRefs(content)

onMounted(() => {
  void content.load()
})

const newest = computed(() => certificates.value.slice(0, 6))
</script>

<template>
  <section
    v-if="newest.length > 0"
    class="border-t border-line py-(--spacing-section)"
    aria-labelledby="certificates-heading"
  >
    <div class="container-page grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <ScrollReveal>
        <SectionHeading
          id="certificates-heading"
          :eyebrow="t('resume.sections.certificates')"
          :title="t('resume.homeTitle')"
          :subtitle="t('resume.homeSubtitle')"
        >
          <BaseButton to="/resume" variant="secondary" arrow class="mt-8">{{
            t('common.viewResume')
          }}</BaseButton>
        </SectionHeading>
      </ScrollReveal>

      <ScrollReveal :delay="90">
        <CertificateGrid :certificates="newest" />
      </ScrollReveal>
    </div>
  </section>
</template>
