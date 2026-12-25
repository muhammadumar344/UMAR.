<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { navItems } from '@shared/config'
import { profile } from '@data/profile'
import { useScrollPosition } from '@shared/lib/useScrollPosition'
import { useUiStore } from '@shared/model/ui.store'
import { LanguageSwitcher } from '@features/language-switcher'
import { AppIcon, BaseButton } from '@shared/ui'
import MobileMenu from './MobileMenu.vue'

/**
 * Floating navbar (spec 9). Transparent over the hero, glass once scrolled.
 */
const route = useRoute()
const { t } = useI18n()
const uiStore = useUiStore()
const { isMobileMenuOpen } = storeToRefs(uiStore)
const { isScrolled } = useScrollPosition(24)

/**
 * The current section's name, shown next to the logo on small screens where
 * the nav links are hidden behind the hamburger — otherwise there is nothing
 * on screen telling you which page you are on.
 */
const currentPageLabel = computed(() => {
  const match = navItems.find((item) =>
    item.to === '/' ? route.path === '/' : route.path.startsWith(item.to),
  )

  return match ? t(`nav.${match.key}`) : null
})

// Any route change closes the mobile overlay.
watch(
  () => route.fullPath,
  () => uiStore.toggleMobileMenu(false),
)
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-[var(--ease-out-soft)]"
    :class="
      isScrolled
        ? 'border-b border-line bg-void/80 backdrop-blur-xl'
        : 'border-b border-transparent bg-transparent'
    "
  >
    <nav
      class="container-page flex h-18 items-center justify-between gap-6"
      :aria-label="t('a11y.mainNav')"
    >
      <div class="flex min-w-0 items-center gap-3">
        <RouterLink
          to="/"
          class="-my-2 shrink-0 py-2 text-lg font-semibold tracking-tight text-ink transition-opacity duration-200 hover:opacity-70"
          :aria-label="t('a11y.homeLink', { name: profile.shortName })"
        >
          {{ profile.shortName.toUpperCase() }}<span class="text-accent">.</span>
        </RouterLink>

        <!-- Current page indicator: small screens only, where the links are hidden. -->
        <Transition name="crumb">
          <span
            v-if="currentPageLabel && !isMobileMenuOpen"
            :key="currentPageLabel"
            class="flex min-w-0 items-center gap-2 lg:hidden"
          >
            <span class="h-3 w-px shrink-0 bg-line-strong" aria-hidden="true" />
            <span class="truncate text-sm text-muted">{{ currentPageLabel }}</span>
          </span>
        </Transition>
      </div>

      <!-- Desktop navigation -->
      <ul class="hidden items-center gap-1 lg:flex">
        <li v-for="item in navItems" :key="item.to">
          <RouterLink
            :to="item.to"
            class="nav-link relative rounded-full py-2 text-sm text-muted transition-colors duration-200 hover:text-ink"
            active-class="is-active text-ink"
          >
            {{ t(`nav.${item.key}`) }}
          </RouterLink>
        </li>
      </ul>

      <div class="flex items-center gap-2">
        <LanguageSwitcher class="hidden sm:block" />

        <!--
          Wrapped rather than classed directly: BaseButton's own `inline-flex`
          competes with a `hidden` utility on the same element, and which one
          wins depends on stylesheet order. Hiding the wrapper is unambiguous.
        -->
        <span class="hidden sm:inline-flex">
          <BaseButton to="/start-project" size="sm" arrow>
            {{ t('nav.startProject') }}
          </BaseButton>
        </span>

        <button
          type="button"
          class="-mr-3 rounded-lg p-3 text-ink transition-colors duration-200 hover:bg-white/5 active:bg-white/10 lg:hidden"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-menu"
          :aria-label="isMobileMenuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')"
          @click="uiStore.toggleMobileMenu()"
        >
          <AppIcon :name="isMobileMenuOpen ? 'x' : 'menu'" :size="22" />
        </button>
      </div>
    </nav>
  </header>

  <MobileMenu />
</template>

<style scoped>
/* The page label cross-fades when the route changes. */
.crumb-enter-active,
.crumb-leave-active {
  transition:
    opacity 220ms var(--ease-out-soft),
    transform 220ms var(--ease-out-soft);
}

.crumb-enter-from,
.crumb-leave-to {
  opacity: 0;
  transform: translateX(-4px);
}

/* Seven links share a narrow laptop screen, so they stand closer together there. */
.nav-link {
  --pad: 0.625rem;

  padding-inline: var(--pad);
}

@media (width >= 70rem) {
  .nav-link {
    --pad: 1rem;
  }
}

/* Underline grows from the centre on hover, and stays put on the active route. */
.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0.25rem;
  left: 50%;
  height: 1px;
  width: 0;
  background-color: var(--color-accent);
  transform: translateX(-50%);
  transition: width 260ms var(--ease-out-soft);
}

.nav-link:hover::after,
.nav-link.is-active::after {
  width: calc(100% - 2 * var(--pad));
}

@media (prefers-reduced-motion: reduce) {
  .nav-link::after {
    transition: none;
  }
}
</style>
