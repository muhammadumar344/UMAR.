<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { navItems } from '@shared/config'
import { socials } from '@data/socials'
import { profile } from '@data/profile'
import { useUiStore } from '@shared/model/ui.store'
import { useScrollLock } from '@shared/lib/useScrollLock'
import { useReducedMotion } from '@shared/lib/useReducedMotion'
import { LanguageSwitcher } from '@features/language-switcher'
import { AppIcon, BaseButton } from '@shared/ui'

const { t } = useI18n()

/**
 * Fullscreen mobile overlay (spec 9). Items animate in sequentially — the
 * stagger is a per-item delay, skipped entirely under reduced motion.
 */
const router = useRouter()
const uiStore = useUiStore()

/** Navigate then close, so the overlay never lingers over the new page. */
const go = (to: string): void => {
  void router.push(to)
  uiStore.toggleMobileMenu(false)
}
const { isMobileMenuOpen } = storeToRefs(uiStore)
const prefersReducedMotion = useReducedMotion()

useScrollLock(isMobileMenuOpen)

const itemDelay = (index: number): string =>
  prefersReducedMotion.value ? '0ms' : `${60 + index * 55}ms`

const transitionName = computed(() => (prefersReducedMotion.value ? 'menu-instant' : 'menu'))
</script>

<template>
  <Transition :name="transitionName">
    <div
      v-if="isMobileMenuOpen"
      id="mobile-menu"
      class="fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-void lg:hidden"
    >
      <div class="container-page flex min-h-full flex-col justify-center gap-8 pt-18 pb-10">
        <ul class="flex flex-col gap-1">
          <li
            v-for="(item, index) in navItems"
            :key="item.to"
            class="menu-item"
            :style="{ transitionDelay: itemDelay(index) }"
          >
            <RouterLink v-slot="{ isExactActive }" :to="item.to" custom>
              <a
                :href="item.to"
                :aria-current="isExactActive ? 'page' : undefined"
                class="group flex items-center gap-4 rounded-xl py-2 pr-3 pl-4 text-3xl font-semibold tracking-tight transition-all duration-200 active:scale-[0.98] active:bg-white/[0.06]"
                :class="isExactActive ? 'text-ink' : 'text-muted'"
                @click.prevent="go(item.to)"
              >
                <!-- Active marker: a lit bar, so the current page is obvious. -->
                <span
                  class="h-7 w-[3px] shrink-0 rounded-full transition-all duration-300"
                  :class="
                    isExactActive
                      ? 'bg-accent shadow-[0_0_10px_var(--color-accent)]'
                      : 'bg-transparent'
                  "
                />

                <span class="flex-1">{{ t(`nav.${item.key}`) }}</span>

                <span
                  class="font-mono text-xs tracking-widest transition-colors duration-200"
                  :class="isExactActive ? 'text-accent' : 'text-faint'"
                >
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
              </a>
            </RouterLink>
          </li>
        </ul>

        <div
          class="menu-item flex flex-col gap-6"
          :style="{ transitionDelay: itemDelay(navItems.length) }"
        >
          <LanguageSwitcher variant="list" />
          <BaseButton to="/start-project" size="lg" arrow block>{{
            t('nav.startProject')
          }}</BaseButton>
        </div>

        <div
          class="menu-item flex flex-col gap-4 border-t border-line pt-8"
          :style="{ transitionDelay: itemDelay(navItems.length + 1) }"
        >
          <a
            :href="`mailto:${profile.email}`"
            class="text-sm text-muted transition-colors duration-200 hover:text-ink"
          >
            {{ profile.email }}
          </a>

          <ul class="flex items-center gap-5">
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
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition: opacity 280ms var(--ease-out-soft);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

/* Each item carries its own delay via inline style, producing the stagger. */
.menu-item {
  transition:
    opacity 420ms var(--ease-out-soft),
    transform 420ms var(--ease-out-soft);
}

.menu-enter-from .menu-item {
  opacity: 0;
  transform: translateY(18px);
}

.menu-leave-to .menu-item {
  opacity: 0;
  transition-delay: 0ms !important;
}

.menu-instant-enter-active,
.menu-instant-leave-active {
  transition: opacity 1ms linear;
}

.menu-instant-enter-from,
.menu-instant-leave-to {
  opacity: 0;
}
</style>
