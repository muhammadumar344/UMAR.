<script setup lang="ts">
import { AboutSection } from '@widgets/about-section'
import { SkillsSection } from '@widgets/skills-section'
import { ContactSection } from '@widgets/contact-section'
import { useI18n } from 'vue-i18n'
import { profile } from '@data/profile'
import { BaseBadge, BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <div class="pt-32">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          :level="1"
          :eyebrow="t('about.pageEyebrow')"
          :title="t('about.statement')"
          :subtitle="t('hero.subtext')"
        />

        <div class="mt-8 flex flex-wrap items-center gap-4">
          <BaseBadge tone="positive" dot pulse>{{ t(`hero.${profile.availability}`) }}</BaseBadge>
          <BaseButton
            v-if="profile.resumeUrl"
            :href="profile.resumeUrl"
            variant="secondary"
            size="sm"
            icon-left="download"
          >
            {{ t('common.downloadCv') }}
          </BaseButton>
        </div>
      </ScrollReveal>
    </div>

    <AboutSection />
    <SkillsSection />
    <ContactSection />
  </div>
</template>
