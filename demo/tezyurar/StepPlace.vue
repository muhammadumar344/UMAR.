<script setup lang="ts">
import { computed } from 'vue'
import data from './film.json'
import GateIcon from './GateIcon.vue'
import birdUrl from './img/bird.webp?url'
import { address, type PlaceId, places } from './order.ts'
import SayPanel from './SayPanel.vue'
import { gate, place } from './state.ts'

defineEmits<{ say: [from: HTMLElement] }>()

const spots = data.bird
const at = ([x, y]: number[]): Record<string, string> => ({
  left: `${(x ?? 0) * 100}%`,
  top: `${(y ?? 0) * 100}%`,
})
/** From the crossing to the customer's door, drawn on the picture. */
const ways: Record<PlaceId, string> = {
  chinor: 'M54 63 C54 57.500 52 54.800 46 54.600 L17 54.200',
  choyxona: 'M54 63 C54.200 54 54.600 45 53 36.500',
  dorixona: 'M54 63 C54.200 57.500 57 55.700 63 55.900 L85 56.600',
}
const words = computed(() => (place.value ? address(gate.value, place.value).slice(0, 2) : []))
const said = computed(() => words.value.map((w) => ({ key: w.key, text: w.text.replace(',', '') })))
</script>

<template>
  <div class="scene">
    <h2 class="ask big">Uyingiz nima yonida?</h2>
    <div class="stage">
      <div class="picture">
        <img :src="birdUrl" alt="Mahalla tepadan: chorrahada katta chinor, choyxona va dorixona" />
        <svg v-if="place" :key="place" class="way" viewBox="0 0 100 100" aria-hidden="true">
          <path :d="ways[place]" pathLength="1" />
        </svg>
        <button
          v-for="p in places"
          :key="p.id"
          type="button"
          class="mark"
          :class="[p.id, { on: place === p.id }]"
          :style="at(spots[p.id].mark)"
          tabindex="-1"
          aria-hidden="true"
          @click="place = p.id"
        >
          {{ p.name }}
        </button>
        <span v-if="place" :key="place" class="home" :style="at(spots[place].home)">
          <GateIcon />
        </span>
      </div>
    </div>
  </div>
  <SayPanel
    small="Sardorga aytish"
    :words="place ? said : [{ key: 'none', text: 'Mo‘ljalni tanlang' }]"
    :off="!place"
    @say="$emit('say', $event)"
  >
    <fieldset class="names">
      <legend class="sr">Mo‘ljal</legend>
      <label v-for="p in places" :key="p.id">
        <input v-model="place" class="sr" type="radio" name="place" :value="p.id" />
        {{ p.name }}
      </label>
    </fieldset>
  </SayPanel>
</template>

<style scoped>
.picture {
  /* the far end of the town may hide only the feet of the question */
  top: max(var(--sky) - var(--side) * 0.09, 58px + 12cqh);
  --side: max(100cqw, (100cqh - var(--sky)) / 0.75);
}
.way {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.way path {
  fill: none;
  stroke: var(--gate);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  animation: draw 0.9s 0.1s var(--ease) both;
}
@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
.mark {
  position: absolute;
  padding: 7px 13px 8px;
  background: #fff;
  color: var(--ink);
  font-size: 1em;
  font-weight: 750;
  line-height: 1.1;
  white-space: nowrap;
  transform: translate(-50%, calc(-100% - 14px));
  transition:
    background-color 0.3s,
    color 0.3s;
}
.mark::after {
  content: '';
  position: absolute;
  bottom: -13px;
  left: calc(50% - 9px);
  border: 9px solid transparent;
  border-top: 14px solid #fff;
  border-bottom: 0;
  transition: border-color 0.3s;
}
.mark:hover {
  background: #ffe9bd;
}
.mark:hover::after {
  border-top-color: #ffe9bd;
}
.mark.choyxona {
  transform: translate(-80%, calc(-100% - 14px));
}
.mark.choyxona::after {
  left: calc(80% - 9px);
}
.mark.dorixona {
  transform: translate(-28%, calc(-100% - 14px));
}
.mark.dorixona::after {
  left: calc(28% - 9px);
}
.mark.on {
  background: var(--gate);
  color: var(--on);
}
.mark.on::after {
  border-top-color: var(--gate);
}
.home {
  position: absolute;
  width: clamp(48px, 9cqw, 76px);
  transform: translate(-50%, -92%);
}
.home svg {
  width: 100%;
  overflow: visible;
  color: var(--gate);
  stroke: #fff;
  stroke-width: 1.6;
  paint-order: stroke;
  animation: hop 0.8s 0.75s cubic-bezier(0.3, 1.5, 0.5, 1) both;
}
@keyframes hop {
  from {
    opacity: 0;
    transform: translateY(-120%) scale(0.6);
  }
  40% {
    opacity: 1;
  }
}
.names {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.names label {
  padding: 17px 4px;
  font-weight: 650;
  text-align: center;
  cursor: pointer;
}
.names label:hover {
  background: #1b2966;
}
.names label:has(:checked) {
  background: #fff;
  color: var(--ink);
}
.names label:has(:focus-visible) {
  outline: 4px solid #fff;
  outline-offset: -8px;
}
.names label:has(:checked:focus-visible) {
  outline-color: var(--ink);
}
/* one line is enough nearly everywhere, so the town may stand higher */
.scene > * {
  --sky: max(29cqh, 130px);
}
.ask {
  font-size: min(12.4cqw, 17cqh);
  white-space: nowrap;
}
@media (max-width: 599px) and (min-height: 721px) {
  .scene > * {
    --sky: 36cqh;
  }
  .ask {
    font-size: 16.5cqw;
    white-space: normal;
  }
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .ask {
    top: 13px;
    right: 8px;
    left: 142px;
    padding: 0;
    font-size: min(8.2cqw, 17cqh);
  }
  .picture {
    top: 44px;
    --side: max(100cqw, (100cqh - 60px) / 0.75);
  }
  .names label {
    padding-block: 8px;
  }
  .mark {
    font-size: 15px;
  }
}
@media (max-aspect-ratio: 1/1) {
  .names label {
    padding: 13px 2px;
  }
}
</style>
