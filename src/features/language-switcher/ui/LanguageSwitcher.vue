<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALES, localeMeta, setLocale, type Locale } from '@shared/i18n'
import { AppIcon } from '@shared/ui'

interface Props {
  /** 'compact' is the navbar pill; 'list' is the stacked mobile-menu variant. */
  variant?: 'compact' | 'list'
}

withDefaults(defineProps<Props>(), { variant: 'compact' })

/**
 * The two variants are separate root nodes, so Vue cannot auto-apply fallthrough
 * attributes. Binding $attrs explicitly keeps `class` working from the parent.
 */
defineOptions({ inheritAttrs: false })

const { t, locale } = useI18n()

const isOpen = ref(false)
const container = ref<HTMLElement | null>(null)

const current = computed(() => localeMeta[locale.value as Locale])

const choose = (next: Locale): void => {
  setLocale(next)
  isOpen.value = false
}

/** Clicking anywhere outside closes the dropdown. */
const handlePointerDown = (event: PointerEvent): void => {
  if (!isOpen.value) return
  if (container.value?.contains(event.target as Node)) return
  isOpen.value = false
}

onMounted(() => document.addEventListener('pointerdown', handlePointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', handlePointerDown))
</script>

<template>
  <!-- Stacked list: used inside the fullscreen mobile menu -->
  <div
    v-if="variant === 'list'"
    v-bind="$attrs"
    class="flex items-center gap-2"
    role="group"
    :aria-label="t('languages.label')"
  >
    <button
      v-for="code in LOCALES"
      :key="code"
      type="button"
      class="min-h-11 rounded-full border px-4 py-2 text-sm transition-all duration-200 active:scale-[0.97]"
      :class="
        locale === code
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-line text-muted hover:border-line-strong hover:text-ink'
      "
      :aria-pressed="locale === code"
      @click="choose(code)"
    >
      {{ localeMeta[code].label }}
    </button>
  </div>

  <!-- Compact dropdown: used in the navbar -->
  <div v-else ref="container" v-bind="$attrs" class="relative">
    <button
      type="button"
      class="flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-all duration-200 hover:border-line-strong hover:text-ink active:bg-white/5"
      :aria-label="t('languages.label')"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      @click="isOpen = !isOpen"
    >
      {{ current.short }}
      <AppIcon
        name="chevron-down"
        :size="13"
        class="transition-transform duration-200"
        :class="isOpen && 'rotate-180'"
      />
    </button>

    <Transition name="lang">
      <ul
        v-if="isOpen"
        class="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-xl border border-line bg-elevated py-1 shadow-2xl"
        role="listbox"
        :aria-label="t('languages.label')"
      >
        <li v-for="code in LOCALES" :key="code">
          <button
            type="button"
            class="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-150"
            :class="locale === code ? 'text-accent' : 'text-muted hover:bg-white/5 hover:text-ink'"
            role="option"
            :aria-selected="locale === code"
            @click="choose(code)"
          >
            {{ localeMeta[code].label }}
            <AppIcon v-if="locale === code" name="check" :size="14" />
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.lang-enter-active,
.lang-leave-active {
  transition:
    opacity 180ms var(--ease-out-soft),
    transform 180ms var(--ease-out-soft);
}

.lang-enter-from,
.lang-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
