<script setup lang="ts">
import { computed } from 'vue'
import { about, som, sum } from './money.ts'
import {
  cost,
  enough,
  gain,
  isBrought,
  isByHand,
  order,
  setMoney,
  steps,
  useBest,
} from './state.ts'

const W = 1000
const H = 100
/** A little further than what is worth spending, to show that more money adds nothing. */
const most = computed(() => Math.max(1, Math.max(enough.value * 1.12, cost.value)))
const best = computed(() => steps.value.at(-1)?.gainSoFar ?? 1)
const top = computed(() => best.value * 1.12)
const x = (money: number): number => (money / most.value) * W
const y = (profit: number): number => H - (Math.max(0, profit) / top.value) * H

const curve = computed(() => {
  const points = steps.value.map(
    (s) => `L${x(s.costSoFar).toFixed(1)} ${y(s.gainSoFar).toFixed(1)}`,
  )

  return `M0 ${H}${points.join('')}L${W} ${y(best.value).toFixed(1)}`
})
const kinds = computed(() => Object.values(order.value).filter((n) => n > 0).length)

/** One press of an arrow key is one pack more or less. */
const nudge = (event: KeyboardEvent): void => {
  const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
  if (!way) return
  event.preventDefault()
  const stops = [0, ...steps.value.map((s) => s.costSoFar)]
  const here = stops.filter((stop) => stop <= cost.value).length - 1
  setMoney(stops[Math.min(stops.length - 1, Math.max(0, here + way))] ?? 0)
}
const lost = computed(() => best.value - gain.value)
</script>

<template>
  <section class="money" aria-label="Ertangi bozor">
    <p class="figure">
      <span>Ertaga bozorga</span>
      <b>{{ som(cost) }}</b>
    </p>

    <div class="slide">
      <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" aria-hidden="true">
        <path class="area" :d="`${curve}V${H}H0Z`" />
        <path
          class="spent"
          :d="`${curve}V${H}H0Z`"
          :style="{ clipPath: `inset(0 ${100 - (cost / most) * 100}% 0 0)` }"
        />
        <path class="curve" :d="curve" />
      </svg>
      <span class="stop" :style="{ left: `${(enough / most) * 100}%` }"></span>
      <span class="handle" :style="{ left: `${(cost / most) * 100}%`, top: `${y(gain)}%` }"></span>
      <input
        type="range"
        min="0"
        :max="most"
        step="10000"
        :value="cost"
        :disabled="isBrought"
        aria-label="Bozorga olib boriladigan pul"
        :aria-valuetext="`${som(cost)}, foyda taxminan ${som(about(gain))}`"
        @keydown="nudge"
        @input="setMoney(Number(($event.target as HTMLInputElement).value))"
      />
    </div>

    <p class="figure">
      <span>Kutilgan foyda</span>
      <b>{{ som(about(gain)) }}</b>
    </p>

    <button
      v-if="(lost > 500 || isByHand) && !isBrought"
      type="button"
      class="best"
      @click="useBest"
    >
      Eng foydalisi<span class="word">: {{ sum(about(best)) }}</span>
    </button>
    <a class="open" href="#royxat"
      >Ro‘yxat<span class="word">, {{ kinds }} xil</span></a
    >
  </section>
</template>
