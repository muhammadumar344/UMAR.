<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { navItems, currentYear } from '@shared/config'
import { profile } from '@data/profile'
import { socials } from '@data/socials'
import { AppIcon } from '@shared/ui'

const { t } = useI18n()
</script>

<template>
  <footer class="border-t border-line bg-void">
    <div class="container-page py-14">
      <div class="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
        <RouterLink
          to="/"
          class="text-lg font-semibold tracking-tight text-ink transition-opacity duration-200 hover:opacity-70"
        >
          {{ profile.shortName.toUpperCase() }}<span class="text-accent">.</span>
        </RouterLink>

        <nav :aria-label="t('a11y.footerNav')">
          <ul class="flex flex-wrap items-center gap-x-7 gap-y-3">
            <li v-for="item in navItems" :key="item.to">
              <RouterLink
                :to="item.to"
                class="text-sm text-muted transition-colors duration-200 hover:text-ink"
              >
                {{ t(`nav.${item.key}`) }}
              </RouterLink>
            </li>
          </ul>
        </nav>

        <ul class="flex items-center gap-5">
          <li v-for="social in socials" :key="social.id">
            <a
              :href="social.url"
              target="_blank"
              rel="noopener noreferrer"
              class="text-muted transition-colors duration-200 hover:text-ink"
              :aria-label="social.label"
            >
              <AppIcon :name="social.icon" :size="19" />
            </a>
          </li>
        </ul>
      </div>

      <div
        class="mt-12 flex flex-col gap-2 border-t border-line pt-8 text-xs text-faint sm:flex-row sm:items-center sm:justify-between"
      >
        <p>{{ t('footer.rights', { year: currentYear, name: profile.shortName }) }}</p>
        <p>{{ t('footer.builtWith') }}</p>
      </div>
    </div>
  </footer>
</template>
