<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import AskPart from './AskPart.vue'
import DatesPart from './DatesPart.vue'
import JoinPart from './JoinPart.vue'
import RoadBar from './RoadBar.vue'
import StagePart from './StagePart.vue'
import StopPart from './StopPart.vue'
import { LOOKS, placeAt, STOPS, windAt, type Mark } from './road'
import { LOGO } from './shapes'
import { at } from './state'

const main = useTemplateRef<HTMLElement>('main')
const stage = useTemplateRef<InstanceType<typeof StagePart>>('stage')

// ---------------------------------------------------------------- scrolling moves the caravan
let marks: Mark[] = []
const isOver = ref(false)
const measure = (): void => {
  const parts = main.value?.querySelectorAll<HTMLElement>('[data-place]') ?? []
  marks = Array.from(parts, (part) => ({ top: part.offsetTop, height: part.offsetHeight }))
  follow()
}
const follow = (): void => {
  if (!marks.length) return
  stage.value?.go(placeAt(scrollY + innerHeight / 2, marks))
  // the menu leaves when the first long text starts to pass under it
  const { top, height } = marks.at(-1)!
  isOver.value = scrollY > top + 30
  stage.value?.setActive(scrollY < top + height)
}

let observer: ResizeObserver | null = null
onMounted(() => {
  observer = new ResizeObserver(measure)
  if (main.value) observer.observe(main.value)
  addEventListener('scroll', follow, { passive: true })
  addEventListener('resize', measure)
})
onUnmounted(() => {
  observer?.disconnect()
  removeEventListener('scroll', follow)
  removeEventListener('resize', measure)
})

// ---------------------------------------------------------------- text takes the colour of the hour
const colours = computed(() => {
  const look = LOOKS[Math.round(at.value)] ?? LOOKS[0]!
  return {
    page: { '--ink': look.ink, '--paper': look.paper },
    head: { '--ink': look.head, '--paper': look.headPaper },
  }
})

const heroWind = computed(() => windAt(at.value, 0).gone)
const heroState = computed(() => (heroWind.value > 0 ? 'is-going' : 'is-here'))
</script>

<template>
  <div class="page" :style="colours.page">
    <a class="skip" href="#sanalar">Sanalarga o‘tish</a>
    <header :class="{ 'is-over': isOver }" :style="colours.head">
      <a class="logo" href="#boshi" aria-label="Karvon, sahifa boshi">
        <svg :viewBox="LOGO.box" aria-hidden="true">
          <path fill-rule="evenodd" :d="LOGO.path" />
        </svg>
      </a>
      <nav aria-label="Sahifa">
        <a href="#samarqand">Yo‘l</a>
        <a href="#sanalar">Sanalar</a>
        <a href="#savollar">Savollar</a>
      </nav>
      <a class="button" href="#yozilish">Joy olish</a>
    </header>

    <main ref="main">
      <div class="journey">
        <StagePart ref="stage" />
        <section id="boshi" class="hero" data-place>
          <div class="pinned blown" :class="heroState" :style="{ '--wind': heroWind }">
            <h1>Samarqanddan Xivagacha besh kunlik yo‘l</h1>
            <div class="start">
              <p>
                Registon, o‘tovdagi tun, Buxoro va Qizilqum. 935 kilometr, bitta karvonda ko‘pi
                bilan 12 kishi.
              </p>
              <a class="button is-big" href="#sanalar">Oyni tanlash</a>
            </div>
          </div>
        </section>
        <StopPart v-for="(stop, index) in STOPS" :key="stop.id" :stop="stop" :index="index + 1" />
        <DatesPart />
        <RoadBar />
      </div>
      <JoinPart />
      <AskPart />
    </main>
  </div>
</template>
