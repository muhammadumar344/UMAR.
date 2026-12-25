<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Certificate } from '@shared/types'
import { AppIcon, BaseModal } from '@shared/ui'
import { formatCertificateDate } from '../model/date'

/** What was learnt, who confirms it and when. A picture opens larger. */
interface Props {
  certificate: Certificate
}

const props = defineProps<Props>()

const { t, locale } = useI18n()

const isOpen = ref(false)

const picture = computed(() => {
  const { image } = props.certificate
  // Built-in pictures come in two sizes.
  const small = /^\/certificates\/.+-1194\.webp$/.test(image)
    ? image.replace('-1194.', '-640.')
    : undefined
  return {
    src: image,
    srcset: small && `${small} 640w, ${image} 1194w`,
    alt: `${props.certificate.title}, ${props.certificate.issuer}`,
  }
})
</script>

<template>
  <article
    class="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 hover:border-line-strong"
  >
    <button
      v-if="certificate.image"
      type="button"
      class="group relative block w-full overflow-hidden border-b border-line bg-base focus-visible:outline-offset-[-3px]"
      :aria-label="t('resume.enlarge', { title: certificate.title })"
      @click="isOpen = true"
    >
      <img
        v-bind="picture"
        sizes="(width < 640px) 92vw, 440px"
        loading="lazy"
        decoding="async"
        class="aspect-[3/2] w-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
      />
      <span
        class="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-void/60 text-ink opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <AppIcon name="arrow-up-right" :size="16" />
      </span>
    </button>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="font-semibold text-ink">{{ certificate.title }}</h3>
      <p class="mt-1 text-sm text-muted">{{ certificate.issuer }}</p>

      <div class="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-3">
        <span class="font-mono text-xs text-accent">
          {{ formatCertificateDate(certificate.date, locale) }}
        </span>
        <a
          v-if="certificate.link"
          :href="certificate.link"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-xs text-muted transition-colors duration-200 hover:text-ink"
        >
          {{ t('resume.checkCertificate') }}
          <AppIcon name="external-link" :size="13" />
        </a>
      </div>
    </div>

    <BaseModal v-model:open="isOpen" :title="certificate.title" size="full">
      <img v-bind="picture" sizes="976px" class="block h-auto w-full rounded-lg" />
    </BaseModal>
  </article>
</template>
