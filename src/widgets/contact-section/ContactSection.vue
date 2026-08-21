<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { profile } from '@data/profile'
import { socials } from '@data/socials'
import { AppIcon, BaseButton, MagneticButton, ScrollReveal } from '@shared/ui'

const { t } = useI18n()

/** Final CTA (spec 27/60). One clear action, one soft alternative. */
</script>

<template>
  <section
    class="relative overflow-hidden border-t border-line py-(--spacing-section)"
    aria-labelledby="contact-heading"
  >
    <div
      class="pointer-events-none absolute inset-0 -z-10"
      aria-hidden="true"
      style="
        background: radial-gradient(
          50rem 30rem at 50% 0%,
          rgba(77, 124, 254, 0.1),
          transparent 65%
        );
      "
    />

    <div class="container-page">
      <ScrollReveal>
        <div class="flex flex-col items-center text-center">
          <p class="mb-6 font-mono text-xs tracking-[0.2em] text-faint uppercase">
            {{ t('contact.ctaEyebrow') }}
          </p>

          <h2 id="contact-heading" class="text-h2 max-w-3xl font-semibold text-balance text-ink">
            {{ t('contact.ctaTitle') }}
          </h2>

          <p class="text-lead mt-6 max-w-xl text-pretty text-muted">
            {{ t('contact.ctaSubtitle') }}
          </p>

          <div class="mt-10 flex flex-wrap items-center justify-center gap-4">
            <span :data-cursor="t('common.cursorOpen')">
              <MagneticButton to="/start-project" arrow>{{
                t('common.startProject')
              }}</MagneticButton>
            </span>
            <BaseButton :href="`mailto:${profile.email}`" size="lg" variant="secondary">{{
              t('common.sayHello')
            }}</BaseButton>
          </div>

          <a
            :href="`mailto:${profile.email}`"
            class="mt-10 text-sm text-muted transition-colors duration-200 hover:text-ink"
          >
            {{ profile.email }}
          </a>

          <ul class="mt-8 flex items-center gap-6">
            <li v-for="social in socials" :key="social.id">
              <a
                :href="social.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-muted transition-colors duration-200 hover:text-ink"
                :aria-label="social.label"
              >
                <AppIcon :name="social.icon" :size="20" />
              </a>
            </li>
          </ul>
        </div>
      </ScrollReveal>
    </div>
  </section>
</template>
