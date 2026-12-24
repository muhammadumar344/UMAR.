<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { DAYS, FIRST, weekday } from './clock.ts'
import HowSure from './HowSure.vue'
import MarketList from './MarketList.vue'
import { som } from './money.ts'
import { createPull, glideTo, halt, isCalm, isPlaying, play } from './motion.ts'
import MoneyBar from './MoneyBar.vue'
import ProductSheet from './ProductSheet.vue'
import ShelfLane from './ShelfLane.vue'
import { drawGoods, isReady, loadGoods, type Goods } from './sprites.ts'
import { day, isOver, layout, now, setMoney, START, stories, useBest, width } from './state.ts'
import TimeAxis from './TimeAxis.vue'

const goods = shallowRef(new Map<string, Goods>())
const dpr = ref(1)
const shelf = useTemplateRef<HTMLElement>('shelf')

const measure = (): void => {
  width.value = shelf.value?.clientWidth ?? 1200
  dpr.value = Math.min(3, Math.max(1, window.devicePixelRatio))
}
const redrawGoods = (): void => {
  goods.value = drawGoods(layout.value.lane, dpr.value)
}
watch([() => layout.value.lane, dpr, isReady], redrawGoods)

/** The day runs up to this moment, then tomorrow's goods drop onto the shelf. */
const open = (): void => {
  if (isCalm) return
  now.value = FIRST
  setMoney(0)
  glideTo(START, 2600, () => {
    useBest()
  })
}

let watcher: ResizeObserver | undefined
onMounted(async () => {
  measure()
  watcher = new ResizeObserver(measure)
  if (shelf.value) watcher.observe(shelf.value)
  if (!isCalm) {
    now.value = FIRST
    setMoney(0)
  }
  await loadGoods()
  open()
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  halt()
})

// ---- pulling the shelf

const pull = createPull()
let held = -1
let startX = 0
const isPulled = ref(false)

const grab = (event: PointerEvent): void => {
  if (event.button !== 0 || (event.target as Element).closest('button, input, .edge')) return
  held = event.pointerId
  startX = event.clientX
}
const drag = (event: PointerEvent): void => {
  if (event.pointerId !== held) return
  if (!isPulled.value) {
    if (Math.abs(event.clientX - startX) < 5) return
    isPulled.value = true
    shelf.value?.setPointerCapture(held)
    pull.grab(event.clientX)
  }
  pull.drag(event.clientX)
}
const letGo = (event: PointerEvent): void => {
  if (event.pointerId !== held) return
  held = -1
  if (isPulled.value) pull.release()
  isPulled.value = false
}
const roll = (event: WheelEvent): void => {
  if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
  event.preventDefault()
  halt()
  pull.move(-event.deltaX)
}

const dayName = computed(() => DAYS[weekday(day.value.today)] ?? '')
const difference = computed(() =>
  day.value.usual > 0 ? Math.round((day.value.taken / day.value.usual - 1) * 100) : 0,
)
const compared = computed(() => {
  const { away } = day.value
  const more = difference.value > 0 ? 'ko‘p' : 'kam'
  const usual = Math.abs(difference.value)
    ? `Odatdagi ${dayName.value}dan ${Math.abs(difference.value)}% ${more}.`
    : ''

  return `${usual} ${away ? `${away} xaridor quruq ketdi.` : ''}`.trim()
})
</script>

<template>
  <div class="page">
    <header class="top">
      <a class="brand label" href="#javon">Peshtaxta</a>
      <nav aria-label="Bo‘limlar">
        <a href="#javon" aria-current="page">Javon</a>
        <a href="#royxat">Ro‘yxat</a>
        <a href="#aniqlik">Aniqlik</a>
      </nav>

      <h1>Mahsulotlar sotilish vaqtiga qarab terilgan</h1>
      <ul class="legend">
        <li><i class="is-sold"></i>sotildi</li>
        <li><i class="is-stock"></i>javonda, shu vaqtda ketadi</li>
        <li><i class="is-lack"></i>xaridor keladi, mahsulot yo‘q</li>
      </ul>

      <div class="today">
        <p class="sum">
          <span>{{ day.today === 0 ? 'Bugungi savdo' : 'Ertangi savdo' }}</span>
          <b>{{ som(day.taken) }}</b>
        </p>
        <p class="compare">{{ compared }}</p>
        <button v-if="isOver" type="button" class="run" @click="glideTo(START, 1600)">
          Bugunga qaytish
        </button>
        <button v-else type="button" class="run" @click="isPlaying ? halt() : play()">
          {{ isPlaying ? 'To‘xtatish' : 'Kunni o‘ynatish' }}
        </button>
      </div>
    </header>

    <main id="javon">
      <section
        ref="shelf"
        class="shelf"
        :class="{ 'is-pulled': isPulled }"
        aria-label="Javon"
        @pointerdown="grab"
        @pointermove="drag"
        @pointerup="letGo"
        @pointercancel="letGo"
        @wheel="roll"
      >
        <TimeAxis />
        <div class="beam" :style="{ left: `${layout.line}px` }"></div>
        <ul>
          <ShelfLane
            v-for="({ product }, i) in stories"
            :key="product.id"
            :index="i"
            :goods="goods.get(product.id)"
            :dpr="dpr"
          />
        </ul>
      </section>
      <MoneyBar />
    </main>
    <MarketList />
    <HowSure />

    <footer class="foot">
      <p>
        Bu konsept sayt: do‘kon, narxlar va savdo o‘ylab topilgan. Ma’lumotlar hech qayerga
        yuborilmaydi.
      </p>
      <a href="/work/peshtaxta">Loyiha haqida</a>
    </footer>

    <ProductSheet />
  </div>
</template>
