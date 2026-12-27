<script setup lang="ts">
import { computed } from 'vue'
import type { Certificate } from '@shared/types'
import CertificateCard from './CertificateCard.vue'

/** Certificates side by side. Those with a picture stand first and larger. */
interface Props {
  certificates: Certificate[]
}

const props = defineProps<Props>()

const large = computed(() => props.certificates.filter(({ image }) => image))
const small = computed(() => props.certificates.filter(({ image }) => !image))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <CertificateCard
      v-for="certificate in large"
      :key="certificate.id"
      :certificate="certificate"
    />
    <!-- Those without a picture fill the place next to the last one, or a row of their own. -->
    <div
      v-if="small.length > 0"
      class="grid gap-4"
      :class="large.length % 2 === 0 && 'sm:col-span-2 sm:grid-cols-3'"
    >
      <CertificateCard
        v-for="certificate in small"
        :key="certificate.id"
        :certificate="certificate"
      />
    </div>
  </div>
</template>
