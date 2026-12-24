<script setup lang="ts">
import { useTemplateRef } from 'vue'

/** The dark band under the picture: things to choose from, and the button that says them aloud. */
defineProps<{
  small: string
  words: { key: string; text: string }[]
  side?: string
  off?: boolean
}>()
const emit = defineEmits<{ say: [from: HTMLElement] }>()
const button = useTemplateRef<HTMLElement>('button')

const say = (): void => {
  if (button.value) emit('say', button.value)
}
</script>

<template>
  <div class="panel">
    <slot />
    <button ref="button" type="button" class="say" :disabled="off" @click="say">
      <span class="small">{{ small }}</span>
      <span class="big">
        <template v-for="(w, i) in words" :key="w.key">
          {{ i ? ' ' : '' }}<span :data-word="w.key">{{ w.text }}</span>
        </template>
      </span>
      <span v-if="side" class="side big">{{ side }}</span>
    </button>
  </div>
</template>

<style scoped>
.panel {
  position: relative;
  z-index: 3;
  background: var(--ink);
}
.say {
  display: grid;
  grid-template: auto auto / minmax(0, 1fr) auto;
  align-items: end;
  width: 100%;
  padding: 13px var(--pad) calc(16px + env(safe-area-inset-bottom) * 0.5);
  background: var(--gate);
  color: var(--on);
  text-align: left;
  transition:
    background-color 0.5s,
    color 0.3s;
}
.say:hover:not(:disabled) {
  background: color-mix(in oklab, var(--gate) 88%, #fff);
}
.say:active:not(:disabled) .big {
  transform: scale(0.97);
}
.say:disabled {
  background: #26336e;
  color: #c9d1f5;
  cursor: default;
}
.small {
  grid-column: 1 / -1;
  font-size: 0.95em;
  font-weight: 650;
  line-height: 1.2;
}
.big {
  font-size: clamp(42px, 4.6vw, 68px);
  line-height: 0.92;
  white-space: nowrap;
  transform-origin: 0 60%;
  transition: transform 0.15s;
}
.big > span {
  display: inline-block;
}
.side {
  font-size: clamp(30px, 3.2vw, 48px);
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .say {
    padding-block: 8px 9px;
  }
  .small {
    display: none;
  }
  .big {
    font-size: 34px;
  }
  .side {
    font-size: 26px;
  }
}
@media (max-aspect-ratio: 1/1) {
  .say {
    padding-block: 9px 11px;
  }
  .small {
    font-size: 16px;
  }
  .big {
    font-size: clamp(34px, 10.6vw, 60px);
  }
  .side {
    font-size: clamp(25px, 7.6vw, 44px);
  }
}
</style>
