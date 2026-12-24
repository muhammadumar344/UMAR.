<script setup lang="ts">
import { computed } from 'vue'
import { clockText, CLOSE, dayOf, DAYS, FIRST, LAST, OPEN, weekday } from './clock.ts'
import { halt } from './motion.ts'
import { layout, now, place, setNow, width } from './state.ts'

const trip = computed(() => place(CLOSE))
const hours = computed(() => {
  const step = width.value < 620 ? 4 : 2
  const list = [0, 24].flatMap((day) =>
    Array.from({ length: 8 }, (_, i) => day + OPEN + i * 2).filter(
      (h) => (h - OPEN - day) % step === 0,
    ),
  )

  return list
    .map((h) => ({ h, x: place(h), text: `${h % 24}` }))
    .filter(({ x }) => {
      const { line, night } = layout.value
      const isBehindTrip = x > trip.value - 14 && x < trip.value + night + 14

      return x > 10 && x < width.value - 10 && !isBehindTrip && Math.abs(x - line) > 44
    })
})
const dayName = computed(() => DAYS[weekday(dayOf(now.value))] ?? '')
const moveTo = (event: Event): void => {
  halt()
  setNow(Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <div class="axis">
    <span
      v-for="{ h, x, text } in hours"
      :key="h"
      class="hour"
      :style="{ transform: `translateX(${x}px)` }"
    >
      <i>{{ text }}</i>
    </span>
    <span class="trip" :style="{ transform: `translateX(${trip}px)`, width: `${layout.night}px` }">
      <span>Bozor <b>06:00</b></span>
    </span>
    <label class="knob" :style="{ left: `${layout.line}px` }">
      <span class="hidden">Vaqt</span>
      <input
        type="range"
        :min="FIRST"
        :max="LAST"
        :step="1 / 6"
        :value="now"
        :aria-valuetext="`${dayName}, ${clockText(now)}`"
        @input="moveTo"
      />
      <span class="time">{{ clockText(now) }}</span>
    </label>
  </div>
</template>
