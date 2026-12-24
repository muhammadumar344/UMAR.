<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import GateIcon from './GateIcon.vue'
import { loadImage } from './gl.ts'
import { address, type GateId, gateOf, gates } from './order.ts'
import SayPanel from './SayPanel.vue'
import { gate } from './state.ts'

defineEmits<{ say: [from: HTMLElement] }>()

const pictures = import.meta.glob<string>('./img/day-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const picture = (id: GateId): string => pictures[`./img/day-${id}.webp`] ?? ''

/** The gate under the brush: the old colour stays until the new one has rolled over it. */
const old = ref(gate.value)
const fresh = ref(gate.value)
watch(gate, async (id) => {
  await loadImage(picture(id)).catch(() => undefined)
  if (gate.value !== id) return
  old.value = fresh.value
  fresh.value = id
})
onMounted(() => {
  for (const g of gates) void loadImage(picture(g.id)).catch(() => undefined)
})

const words = computed(() =>
  address(gate.value, null).map((w, i) => (i ? w : { ...w, text: cap(w.text) })),
)
const cap = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)
</script>

<template>
  <div class="scene">
    <h2 class="ask big">Darvozangiz qaysi rangda?</h2>
    <div class="stage">
      <div class="picture">
        <img :src="picture(old)" alt="" />
        <img
          :key="fresh"
          class="paint"
          :src="picture(fresh)"
          :alt="`${gateOf(fresh).name} darvoza, yonida mushuk o‘tirgan o‘rindiq va gullar`"
        />
      </div>
    </div>
  </div>
  <SayPanel small="Sardorga aytish" :words="words" @say="$emit('say', $event)">
    <fieldset class="paints">
      <legend class="sr">Darvoza rangi</legend>
      <label v-for="g in gates" :key="g.id" :data-gate="g.id">
        <input v-model="gate" class="sr" type="radio" name="gate" :value="g.id" />
        <GateIcon />
        <span>{{ g.name }}</span>
      </label>
    </fieldset>
  </SayPanel>
</template>

<style scoped>
.picture {
  top: calc(var(--sky) - var(--side) * 0.3);
  --side: max(100cqw, (100cqh - var(--sky)) / 0.49);
}
.paint {
  position: absolute;
  inset: 0;
  animation: paint 0.9s var(--ease);
}
@keyframes paint {
  from {
    clip-path: polygon(0 0, 100% 0, 100% 18%, 0 30%);
  }
  to {
    clip-path: polygon(0 0, 100% 0, 100% 118%, 0 130%);
  }
}
.paints {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.paints label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 4px;
  font-weight: 650;
  cursor: pointer;
}
.paints svg {
  width: 38px;
  height: 38px;
  color: var(--gate);
  transition: transform 0.35s var(--ease);
}
.paints label:hover svg {
  transform: translateY(-3px);
}
.paints label:has(:checked) {
  background: #fff;
  color: var(--ink);
}
.paints label:has(:checked) svg {
  transform: scale(1.12);
}
.paints label:has(:focus-visible) {
  outline: 4px solid #fff;
  outline-offset: -8px;
}
.paints label:has(:checked:focus-visible) {
  outline-color: var(--ink);
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .paints label {
    padding-block: 5px;
  }
  .paints svg {
    width: 28px;
    height: 28px;
  }
}
@media (max-aspect-ratio: 1/1) {
  .paints label {
    flex-direction: column;
    gap: 2px;
    padding: 9px 2px 8px;
  }
  .paints svg {
    width: 32px;
    height: 32px;
  }
}
</style>
