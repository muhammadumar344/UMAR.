<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ContactForm } from '@features/contact-form'
import { profile } from '@data/profile'
import { socials } from '@data/socials'
import { AppIcon, BaseBadge, BaseButton, ScrollReveal, SectionHeading } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <section class="pt-32 pb-(--spacing-section)" aria-labelledby="contact-page-heading">
    <div class="container-page">
      <ScrollReveal>
        <SectionHeading
          id="contact-page-heading"
          :level="1"
          :eyebrow="t('contact.eyebrow')"
          :title="t('contact.pageTitle')"
          :subtitle="t('contact.pageSubtitle')"
        />
      </ScrollReveal>

      <div class="mt-16 grid gap-14 lg:grid-cols-[1fr_22rem] lg:gap-20">
        <ScrollReveal>
          <ContactForm />
        </ScrollReveal>

        <ScrollReveal :delay="120">
          <aside class="flex flex-col gap-8">
            <div>
              <BaseBadge tone="positive" dot pulse>{{
                t(`hero.${profile.availability}`)
              }}</BaseBadge>
            </div>

            <div>
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('common.email') }}
              </h2>
              <a
                :href="`mailto:${profile.email}`"
                class="mt-3 block text-ink transition-colors duration-200 hover:text-accent"
              >
                {{ profile.email }}
              </a>
            </div>

            <div>
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('contact.basedIn') }}
              </h2>
              <p class="mt-3 flex items-center gap-2 text-muted">
                <AppIcon name="map-pin" :size="16" />
                {{ profile.location }}
              </p>
            </div>

            <div>
              <h2 class="font-mono text-xs tracking-[0.2em] text-faint uppercase">
                {{ t('contact.elsewhere') }}
              </h2>
              <ul class="mt-4 flex flex-col gap-3">
                <li v-for="social in socials" :key="social.id">
                  <a
                    :href="social.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-center gap-3 text-sm text-muted transition-colors duration-200 hover:text-ink"
                  >
                    <AppIcon :name="social.icon" :size="17" />
                    <span>{{ social.label }}</span>
                    <span class="ml-auto text-faint">{{ social.handle }}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div class="border-t border-line pt-8">
              <p class="mb-4 text-sm text-muted">{{ t('contact.haveProject') }}</p>
              <BaseButton to="/start-project" variant="secondary" arrow block>
                {{ t('common.startProject') }}
              </BaseButton>
            </div>
          </aside>
        </ScrollReveal>
      </div>
    </div>
  </section>
</template>
