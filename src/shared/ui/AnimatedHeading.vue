<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGsap } from '@shared/lib/useGsap'
import { EASE } from '@shared/lib/gsap'

interface Props {
  /** Each entry becomes its own masked line. */
  lines: string[]
  /** Words rendered in the accent colour, matched case-insensitively. */
  accentWords?: string[]
  level?: 1 | 2
  /** Play immediately on mount (hero) instead of waiting for scroll. */
  immediate?: boolean
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  accentWords: () => [],
  level: 2,
  immediate: false,
})

/**
 * Cinematic line-by-line heading reveal.
 *
 * Each line sits inside an `overflow: hidden` mask and slides up from below it,
 * so the text appears to rise out of the page rather than just fading. Lines
 * are staggered, which is what makes it read as one deliberate movement instead
 * of several separate animations.
 */
const root = ref<HTMLElement | null>(null)

const accentSet = computed(
  () => new Set(props.accentWords.map((word) => word.toLowerCase().replace(/[.,—]/g, ''))),
)

const parsedLines = computed(() =>
  props.lines.map((line) =>
    line.split(' ').map((word) => ({
      word,
      isAccent: accentSet.value.has(word.toLowerCase().replace(/[.,—]/g, '')),
    })),
  ),
)

useGsap(root, ({ gsap, self }) => {
  const targets = self.selector?.('.heading-line-inner')
  if (!targets || targets.length === 0) return

  gsap.fromTo(
    targets,
    { yPercent: 115 },
    {
      yPercent: 0,
      duration: 1.05,
      ease: EASE.expo,
      stagger: 0.09,
      ...(props.immediate
        ? { delay: 0.15 }
        : {
            scrollTrigger: { trigger: root.value, start: 'top 85%', once: true },
          }),
    },
  )
})
</script>

<template>
  <component :is="`h${level}`" :id="id" ref="root" class="heading">
    <span v-for="(tokens, lineIndex) in parsedLines" :key="lineIndex" class="heading-line">
      <span class="heading-line-inner">
        <span
          v-for="(token, wordIndex) in tokens"
          :key="`${lineIndex}-${wordIndex}`"
          :class="token.isAccent && 'text-accent'"
          >{{ token.word }}{{ wordIndex < tokens.length - 1 ? ' ' : '' }}</span
        >
      </span>
    </span>
  </component>
</template>

<style scoped>
.heading-line {
  display: block;
  overflow: hidden;
  /* Descenders would otherwise be clipped by the mask. */
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
}

.heading-line-inner {
  display: block;
  will-change: transform;
}

/* No mask animation when motion is reduced — the text is simply there. */
@media (prefers-reduced-motion: reduce) {
  .heading-line {
    overflow: visible;
  }

  .heading-line-inner {
    will-change: auto;
  }
}
</style>
