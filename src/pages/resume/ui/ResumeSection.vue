<script setup lang="ts">
import { ScrollReveal } from '@shared/ui'

/** One row of the resume: what it is on the left, the content on the right. */
interface Props {
  id: string
  title: string
}

defineProps<Props>()
</script>

<template>
  <section
    :id="id"
    class="scroll-mt-20 border-t border-line py-12 lg:py-16"
    :aria-labelledby="`${id}-heading`"
  >
    <div class="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-12">
      <ScrollReveal>
        <h2 :id="`${id}-heading`" class="text-h3 font-semibold text-ink">{{ title }}</h2>
      </ScrollReveal>

      <ScrollReveal :delay="80">
        <slot />
      </ScrollReveal>
    </div>
  </section>
</template>
