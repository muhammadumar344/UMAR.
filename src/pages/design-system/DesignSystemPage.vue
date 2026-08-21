<script setup lang="ts">
import { ref } from 'vue'
import {
  AppIcon,
  BaseBadge,
  BaseButton,
  BaseCard,
  BaseInput,
  BaseModal,
  BaseSelect,
  BaseTextarea,
  GlassCard,
  MagneticButton,
  SectionHeading,
  TechnologyBadge,
} from '@shared/ui'
import { useUiStore } from '@shared/model/ui.store'
import { budgetValues } from '@shared/config'
import { useI18n } from 'vue-i18n'
import { marqueeTechnologies } from '@data/projects'

/**
 * DEV-ONLY gallery. Not registered in production builds — it exists so every
 * primitive can be checked for states, spacing and responsive behaviour in one
 * place (spec 62, step 4).
 */
const { t } = useI18n()
const uiStore = useUiStore()

const name = ref('')
const email = ref('')
const brief = ref('')
const budget = ref('')
const isModalOpen = ref(false)

const swatches = [
  { token: '--color-void', label: 'void' },
  { token: '--color-base', label: 'base' },
  { token: '--color-surface', label: 'surface' },
  { token: '--color-elevated', label: 'elevated' },
  { token: '--color-ink', label: 'ink' },
  { token: '--color-muted', label: 'muted' },
  { token: '--color-faint', label: 'faint' },
  { token: '--color-accent', label: 'accent' },
  { token: '--color-accent-soft', label: 'accent-soft' },
]
</script>

<template>
  <main id="main" class="min-h-dvh bg-void py-20">
    <div class="container-page flex flex-col gap-24">
      <SectionHeading
        eyebrow="Phase 2"
        title="Design System"
        subtitle="Every primitive, every state. Dev-only route."
      />

      <!-- Colour -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Colour</h2>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div v-for="swatch in swatches" :key="swatch.token" class="flex flex-col gap-2">
            <div
              class="h-20 rounded-xl border border-line"
              :style="{ backgroundColor: `var(${swatch.token})` }"
            />
            <span class="font-mono text-xs text-muted">{{ swatch.label }}</span>
          </div>
        </div>
      </section>

      <!-- Typography -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Typography</h2>
        <div class="flex flex-col gap-6">
          <p class="text-display font-semibold text-ink">Display</p>
          <p class="text-h2 font-semibold text-ink">Heading two</p>
          <p class="text-h3 font-semibold text-ink">Heading three</p>
          <p class="text-lead text-muted">
            Lead paragraph — readable body copy that scales fluidly between mobile and desktop.
          </p>
          <p class="font-mono text-xs tracking-[0.2em] text-faint uppercase">Mono eyebrow label</p>
        </div>
      </section>

      <!-- Buttons -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Buttons</h2>

        <div class="flex flex-col gap-8">
          <div class="flex flex-wrap items-center gap-4">
            <BaseButton variant="primary" arrow>Start a Project</BaseButton>
            <BaseButton variant="secondary" arrow>View My Work</BaseButton>
            <BaseButton variant="outline" arrow="diagonal">Live Demo</BaseButton>
            <BaseButton variant="ghost">Ghost</BaseButton>
          </div>

          <div class="flex flex-wrap items-center gap-4">
            <BaseButton size="sm" arrow>Small</BaseButton>
            <BaseButton size="md" arrow>Medium</BaseButton>
            <BaseButton size="lg" arrow>Large</BaseButton>
          </div>

          <div class="flex flex-wrap items-center gap-4">
            <BaseButton loading>Loading</BaseButton>
            <BaseButton disabled arrow>Disabled</BaseButton>
            <BaseButton icon-left="mail">With icon</BaseButton>
            <BaseButton to="/" variant="secondary" arrow>Router link</BaseButton>
            <BaseButton href="https://example.com" variant="outline" arrow="diagonal">
              External
            </BaseButton>
          </div>

          <div class="flex flex-wrap items-center gap-4">
            <MagneticButton arrow>Magnetic (hover me)</MagneticButton>
          </div>
        </div>
      </section>

      <!-- Badges -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Badges</h2>
        <div class="flex flex-col gap-6">
          <div class="flex flex-wrap items-center gap-3">
            <BaseBadge tone="positive" dot pulse>Available for new projects</BaseBadge>
            <BaseBadge tone="accent">In Progress</BaseBadge>
            <BaseBadge tone="neutral">Completed</BaseBadge>
            <BaseBadge tone="warning">Coming Soon</BaseBadge>
            <BaseBadge tone="danger">Cancelled</BaseBadge>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <TechnologyBadge v-for="tech in marqueeTechnologies" :key="tech" :name="tech" />
          </div>
        </div>
      </section>

      <!-- Cards -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Cards</h2>
        <div class="grid gap-6 md:grid-cols-3">
          <BaseCard>
            <h3 class="mb-2 font-semibold text-ink">Base card</h3>
            <p class="text-sm text-muted">Static surface for grouped content.</p>
          </BaseCard>

          <BaseCard interactive>
            <h3 class="mb-2 font-semibold text-ink">Interactive card</h3>
            <p class="text-sm text-muted">Lifts on hover. Try it.</p>
          </BaseCard>

          <GlassCard>
            <h3 class="mb-2 font-semibold text-ink">Glass card</h3>
            <p class="text-sm text-muted">Blurred translucent surface.</p>
          </GlassCard>
        </div>
      </section>

      <!-- Icons -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Icons</h2>
        <div class="flex flex-wrap items-center gap-6 text-muted">
          <AppIcon name="github" :size="22" />
          <AppIcon name="linkedin" :size="22" />
          <AppIcon name="telegram" :size="22" />
          <AppIcon name="instagram" :size="22" />
          <span class="h-6 w-px bg-line" />
          <AppIcon name="globe" :size="22" />
          <AppIcon name="rocket" :size="22" />
          <AppIcon name="server" :size="22" />
          <AppIcon name="sparkles" :size="22" />
          <AppIcon name="box" :size="22" />
          <AppIcon name="layout-dashboard" :size="22" />
          <AppIcon name="unknown-icon-name" :size="22" />
        </div>
      </section>

      <!-- Form controls -->
      <section>
        <h2 class="text-h3 mb-8 font-semibold text-ink">Form controls</h2>
        <div class="grid max-w-3xl gap-6 md:grid-cols-2">
          <BaseInput v-model="name" label="Name" placeholder="Your name" required />
          <BaseInput
            v-model="email"
            label="Email"
            type="email"
            placeholder="you@company.com"
            error="Enter a valid email address."
          />
          <BaseSelect
            v-model="budget"
            label="Budget"
            placeholder="Select a range"
            :options="budgetValues.map((value) => ({ value, label: t(`request.budget.${value}`) }))"
            hint="Ranges are starting points, not fixed quotes."
          />
          <BaseInput label="Disabled" placeholder="Not editable" disabled />
          <div class="md:col-span-2">
            <BaseTextarea
              v-model="brief"
              label="Project description"
              placeholder="Tell me what you're building…"
              :maxlength="400"
              hint="A couple of sentences is plenty to start."
            />
          </div>
        </div>
      </section>

      <!-- Overlays -->
      <section class="pb-24">
        <h2 class="text-h3 mb-8 font-semibold text-ink">Overlays</h2>
        <div class="flex flex-wrap gap-4">
          <BaseButton variant="secondary" @click="isModalOpen = true">Open modal</BaseButton>
          <BaseButton variant="outline" @click="uiStore.notify('Project request sent.', 'success')">
            Success toast
          </BaseButton>
          <BaseButton variant="outline" @click="uiStore.notify('Something went wrong.', 'error')">
            Error toast
          </BaseButton>
        </div>

        <BaseModal v-model:open="isModalOpen" title="Start a project">
          <p class="text-sm text-muted">
            Focus is trapped inside this dialog, Escape closes it, and the page behind cannot
            scroll. Tab through to confirm.
          </p>
          <div class="mt-6 flex flex-col gap-4">
            <BaseInput label="Name" placeholder="Your name" />
            <BaseInput label="Email" type="email" placeholder="you@company.com" />
          </div>

          <template #footer>
            <div class="flex justify-end gap-3">
              <BaseButton variant="ghost" @click="isModalOpen = false">Cancel</BaseButton>
              <BaseButton arrow @click="isModalOpen = false">Send</BaseButton>
            </div>
          </template>
        </BaseModal>
      </section>
    </div>
  </main>
</template>
