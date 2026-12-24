<script setup lang="ts">
import { computed } from 'vue'
import CamelRow from './CamelRow.vue'
import { phaseName } from './moon'
import MoonIcon from './MoonIcon.vue'
import { chosen, chosenId, night, riding } from './state'
import {
  bagFor,
  dayName,
  dayOf,
  describeNight,
  after,
  money,
  monthName,
  priceFor,
  spanName,
  TOURS,
  warmthOf,
  yurtPhase,
} from './tours'

const tours = TOURS.map((tour) => ({ ...tour, phase: yurtPhase(tour.id) }))
const months = [...new Set(TOURS.map(({ id }) => monthName(id)))].map((name) => ({
  name,
  tours: tours.filter(({ id }) => monthName(id) === name),
}))
const warmth = computed(() => warmthOf(chosen.value.id))
const bag = computed(() => bagFor(chosen.value.id, night.value))
</script>

<template>
  <section id="sanalar" class="dates" data-place>
    <div class="choose">
      <h2>Oyni tanlang</h2>
      <p class="lead">
        Ikkinchi tun o‘tovda o‘tadi. O‘sha kecha tepangizda qanday oy turishi sanaga bog‘liq: oysiz
        tunda Somon yo‘li ko‘rinadi, to‘lin oyda esa cho‘l kechasi ham yorug‘.
      </p>

      <fieldset>
        <legend>Yo‘lga chiqish kuni, 2027-yil</legend>
        <div
          v-for="month in months"
          :key="month.name"
          class="month"
          :style="{ '--days': month.tours.length }"
        >
          <span class="name">{{ month.name }}</span>
          <label v-for="tour in month.tours" :key="tour.id" :class="{ 'is-full': !tour.left }">
            <input
              v-model="chosenId"
              type="radio"
              name="sana"
              :value="tour.id"
              :disabled="!tour.left"
            />
            <MoonIcon :phase="tour.phase" />
            <b>{{ dayOf(tour.id) }}</b>
            <span class="hidden">
              {{ dayName(tour.id) }}, {{ phaseName(tour.phase)
              }}{{ tour.left ? '' : ', joy qolmagan' }}
            </span>
          </label>
        </div>
      </fieldset>

      <div class="chosen" aria-live="polite">
        <h3>{{ spanName(chosen.id) }}</h3>
        <p>
          O‘tovdagi tun {{ dayName(after(chosen.id, 1)) }}da. {{ describeNight(night) }} Kunduzi
          {{ warmth.day }}, kechasi {{ warmth.night }} daraja atrofida.
        </p>
        <CamelRow :riding="riding" />
        <p>
          Karvonda {{ riding ? `${riding} kishi bor, ` : '' }}{{ chosen.left }} joy bo‘sh. Bir
          kishiga {{ money(priceFor(2).each) }}.
        </p>
        <details>
          <summary>Nima olish kerak</summary>
          <ul>
            <li v-for="item in bag" :key="item">{{ item }}</li>
          </ul>
        </details>
        <a class="button is-big" href="#yozilish">Shu sanaga yozilish</a>
      </div>
    </div>
  </section>
</template>
