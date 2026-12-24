<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import BookingForm from './BookingForm.vue'
import PlateArt from './PlateArt.vue'
import TeapotArt from './TeapotArt.vue'
import {
  brew,
  CLOSES,
  formatHour,
  formatSum,
  inkFor,
  isDark,
  minutesUntilOpen,
  OPENS,
  periods,
  servingAt,
} from './schedule'

const clock = (): number => {
  const date = new Date()
  return date.getHours() + date.getMinutes() / 60
}

/** Real time, refreshed every half minute. */
const now = ref(clock())
let timer = 0
onMounted(() => {
  timer = window.setInterval(() => (now.value = clock()), 30_000)
})
onUnmounted(() => window.clearInterval(timer))

/** Set once the visitor moves the slider; until then the page follows the clock. */
const chosen = ref<number | null>(null)

const isClosedNow = computed(() => servingAt(now.value) === null)
/** At night there is nothing to serve, so the page previews the morning. */
const hour = computed(() => chosen.value ?? (isClosedNow.value ? OPENS : now.value))
const period = computed(() => servingAt(Math.min(hour.value, CLOSES - 0.01)) ?? periods[0])

const isLive = computed(() => chosen.value === null)
const isResting = computed(() => isLive.value && isClosedNow.value)

const wait = computed(() => {
  const minutes = minutesUntilOpen(now.value)
  const hours = Math.floor(minutes / 60)
  if (hours === 0) return `${minutes} daqiqadan`
  return minutes % 60 === 0 ? `${hours} soatdan` : `${hours} soat ${minutes % 60} daqiqadan`
})

const tea = computed(() => brew(hour.value))

watchEffect(() => {
  const { style } = document.documentElement
  style.setProperty('--tea', tea.value)
  style.setProperty('--ink', inkFor(hour.value))
})

/** The poured tea must stand out from a page that is already tea-coloured. */
const poured = computed(() => (isDark(hour.value) ? '#d98a3a' : '#a8641a'))

const teas = [
  { name: 'Ko‘k choy, 95', detail: 'Toshkentcha, uch marta qaytarilgan', price: 8_000 },
  { name: 'Qora choy', detail: 'Samarqandcha, to‘q', price: 8_000 },
  { name: 'Limonli novvot choy', detail: 'Katta choynak', price: 22_000 },
  { name: 'Namatak', detail: 'Tog‘dan, asal bilan', price: 18_000 },
]
</script>

<template>
  <a class="skip" href="#booking">Stol band qilishga o‘tish</a>

  <div class="day">
    <header>
      <a class="brand" href="#">Qirq choynak</a>
      <nav aria-label="Asosiy">
        <a href="#teas">Choylar</a>
        <a href="#booking">Stol band qilish</a>
      </nav>
    </header>

    <main class="now">
      <div class="words" aria-live="polite">
        <p class="clock">
          {{
            isResting
              ? `Hozir ${formatHour(now)}, yopiqmiz`
              : isLive
                ? `Hozir ${formatHour(now)}`
                : `Soat ${formatHour(hour)} da`
          }}
        </p>
        <h1>{{ isResting ? 'Choynaklar dam olyapti' : period?.headline }}</h1>
        <p class="detail">
          {{
            isResting
              ? `Soat 07:00 da ochamiz, ${wait} keyin. Ungacha kunni surib, menyuni ko‘rib turing.`
              : period?.detail
          }}
        </p>
      </div>
      <TeapotArt class="pot" :tea="poured" />
    </main>

    <div class="slider">
      <div class="tabs">
        <button
          v-for="item in periods"
          :key="item.id"
          type="button"
          :style="{ flexGrow: item.to - item.from }"
          :aria-pressed="item.id === period?.id"
          @click="chosen = item.from + 1"
        >
          <strong>{{ item.tab }}</strong>
          <span>{{ formatHour(item.from) }}</span>
        </button>
      </div>
      <input
        type="range"
        :min="OPENS"
        :max="CLOSES"
        step="0.25"
        :value="hour"
        aria-label="Kun soati"
        :aria-valuetext="formatHour(hour)"
        @input="chosen = Number(($event.target as HTMLInputElement).value)"
      />
      <button v-if="!isLive" type="button" class="back" @click="chosen = null">
        Hozirgi vaqtga qaytish
      </button>
    </div>

    <ul class="dishes" :aria-label="`${period?.tab} menyusi`">
      <li v-for="(dish, index) in period?.dishes" :key="dish.name">
        <PlateArt :kind="dish.food" :rim="index" />
        <h2>{{ dish.name }}</h2>
        <p>{{ dish.detail }}</p>
        <p class="price">{{ formatSum(dish.price) }}</p>
      </li>
    </ul>
  </div>

  <section id="teas" class="teas" aria-labelledby="teas-title">
    <h2 id="teas-title">Choy kun bo‘yi bor</h2>
    <ul>
      <li v-for="item in teas" :key="item.name">
        <h3>{{ item.name }}</h3>
        <p>{{ item.detail }}</p>
        <p class="price">{{ formatSum(item.price) }}</p>
      </li>
    </ul>
  </section>

  <section id="booking" class="booking" aria-labelledby="booking-title">
    <h2 id="booking-title">Stolni o‘zingiz tanlang</h2>
    <BookingForm :now="now" />
  </section>

  <footer>
    <p>
      Qirq choynak — o‘ylab topilgan choyxona. Bu sahifa konsept: yozilgan ma’lumot hech qayerga
      yuborilmaydi.
    </p>
    <a href="/work/qirq-choynak">Loyiha haqida</a>
  </footer>
</template>
