<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import data from './film.json'
import GateIcon from './GateIcon.vue'
import { loadImage } from './gl.ts'
import topUrl from './img/top.webp?url'
import { RoadMap } from './map.ts'
import { gateOf, listed, placeOf, places, sum, total } from './order.ts'
import { branchOf, STOPS, stopOf } from './ride.ts'
import { cart, gate, isCalm, minutes, phase, place, spot } from './state.ts'

const PAINT = { kok: '#2f74ff', yashil: '#17b56c', anor: '#ff3d5c', tilla: '#ffc02e' } as const
const roads = import.meta.glob<string>('./img/way-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const couriers = import.meta.glob<string>('./img/map-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const goal = computed(() => place.value ?? 'chinor')
const points = data.map.points
const at = ([x, y]: number[]): Record<string, string> => ({
  left: `${(x ?? 0) * 100}%`,
  top: `${(y ?? 0) * 100}%`,
})

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
/** Which part of the picture to show when it is wider than the half: at the start and at the end. */
const LOOK = { chinor: [0.2, 0.12], choyxona: [0.4, 0.5], dorixona: [0.6, 0.95] } as const
const focus = ref<number>(LOOK[goal.value][0])
/** 0 at the start, 1 when he is almost home: a low screen then shows more of the upper streets. */
const near = ref(0)
let map: RoadMap | null = null
let raf = 0

const paint = (now: number): void => {
  map?.draw(spot.value, PAINT[gate.value], isCalm ? 0 : now / 1000, 0)
  const [from, to] = LOOK[goal.value]
  const gone = spot.value.way === 'm' ? 0 : Math.min(1, spot.value.at * 1.3)
  const ease = isCalm ? 1 : 0.05
  focus.value += (from + (to - from) * gone - focus.value) * ease
  near.value += (gone - near.value) * ease
  raf = requestAnimationFrame(paint)
}
onMounted(async () => {
  if (!canvas.value) return
  const branch = branchOf[goal.value]
  const [road, courier] = await Promise.all([
    loadImage(roads[`./img/way-${branch}.webp`] ?? ''),
    loadImage(couriers[`./img/map-${gate.value}.webp`] ?? ''),
  ]).catch(() => [])
  if (!canvas.value) return
  map = new RoadMap(canvas.value)
  if (road) map.setRoad(branch, road)
  if (courier) map.setCourier(courier)
  raf = requestAnimationFrame(paint)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  map?.dispose()
})

const cap = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)
const said = computed(() => {
  const p = placeOf(goal.value)
  const g = gateOf(gate.value)
  switch (phase.value) {
    case 'ready':
      return 'Sardor buyurtmani oldi'
    case 'a':
      return 'Sardor sizga kelyapti'
    case 'cross':
      return `${p.name}ni qidiryapti`
    case 'b':
    case 'branch':
      return `${p.from} ${p.way} yurdi`
    case 'z':
      return 'Ko‘changizga kirdi'
    case 'pick':
      return `${cap(g.said)} darvozani qidiryapti`
    default:
      return 'Darvozangizni topdi'
  }
})
</script>

<template>
  <div class="scene dusk">
    <p class="left big">
      <span class="number">{{ minutes }}</span>
      <span class="unit">daqiqa</span>
    </p>
    <div class="map" :style="{ '--focus': focus, '--near': near }">
      <img :src="topUrl" alt="Mahalla kechqurun tepadan: kuryer uyingizga kelayotgan yo‘l" />
      <canvas ref="canvas" width="1200" height="1050" />
      <span
        v-for="p in places"
        :key="p.id"
        class="mark"
        :class="[p.id, { on: p.id === goal }]"
        :style="at(points[p.id].mark)"
      >
        {{ p.name }}
      </span>
      <span class="home" :style="at(points[goal].home)"><GateIcon /></span>
    </div>
  </div>
  <div class="panel">
    <ol class="stops" aria-hidden="true">
      <li v-for="(s, i) in STOPS" :key="s" :class="{ past: i <= stopOf(phase) }" />
    </ol>
    <p class="said">{{ said }}</p>
    <p class="food">{{ listed(cart) }}, {{ sum(total(cart)) }} so‘m</p>
    <p class="soon big" aria-hidden="true">{{ minutes }} daqiqa</p>
  </div>
</template>

<style scoped>
.dusk {
  background: linear-gradient(#1b2280 0%, #5a46b8 30%, #c66bb0 50%, #ff9c78 66%);
}
.left {
  position: absolute;
  top: max(58px, 7cqh);
  right: 0;
  left: 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0.07em;
  font-size: min(58cqw, 50cqh);
  line-height: 0.74;
}
.unit {
  font-size: 0.3em;
}
.map {
  position: absolute;
  bottom: calc(var(--tall) * -0.05);
  left: calc((100cqw - var(--tall) * 1.142857) * var(--focus));
  height: var(--tall);
  aspect-ratio: 8 / 7;
  --tall: max(100cqw * 0.875, 108cqh);
}
.map img,
.map canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.mark {
  position: absolute;
  padding: 4px 9px 5px;
  background: rgb(16 27 77 / 82%);
  font-size: 0.85em;
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
  transform: translate(-50%, -100%);
}
.mark.on {
  z-index: 1;
  background: #fff;
  color: var(--ink);
}
.mark.choyxona {
  transform: translate(-60%, -190%);
}
.mark.dorixona {
  transform: translate(-10%, -150%);
}
.home {
  position: absolute;
  width: 46px;
  color: var(--gate);
  transform: translate(-50%, -96%);
}
.home svg {
  width: 100%;
  overflow: visible;
  stroke: #fff;
  stroke-width: 1.8;
  paint-order: stroke;
}
.panel {
  position: relative;
  z-index: 3;
  display: grid;
  align-content: center;
  gap: 2px;
  height: var(--band);
  padding: 8px var(--pad) 10px;
  background: var(--ink);
}
.stops {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stops li {
  height: 7px;
  background: linear-gradient(var(--gate) 0 0) no-repeat 0 / 0 100% #33407c;
  transition: background-size 0.8s var(--ease);
}
.stops li.past {
  background-size: 100% 100%;
}
.said {
  font-size: clamp(19px, 1.7vw, 25px);
  font-weight: 750;
  line-height: 1.15;
}
.food {
  color: #c9d1f5;
  font-size: 0.9em;
}
.soon {
  display: none;
}
/* the names would cover one another: only the one he was told stays */
@container (max-width: 700px) {
  .mark:not(.on) {
    display: none;
  }
}
/* no room for the minutes in this sky: they move down to the words */
@media (max-aspect-ratio: 1/1), (max-height: 520px) {
  .left,
  .mark,
  .food {
    display: none;
  }
  .panel {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
  }
  .soon {
    display: block;
    font-size: 40px;
  }
}
@media (max-aspect-ratio: 1/1) {
  .map {
    bottom: calc(var(--tall) * (-0.1 - 0.05 * var(--near)));
  }
  .home {
    width: 36px;
  }
  .panel {
    height: 58px;
  }
}
</style>
