<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { aboutText, CLOSE, dayOf, OPEN } from './clock.ts'
import { sum } from './money.ts'
import { isCalm } from './motion.ts'
import type { Goods } from './sprites.ts'
import {
  isBrought,
  isOver,
  lanes,
  layout,
  now,
  opened,
  order,
  place,
  setPieces,
  stories,
  width,
} from './state.ts'

const props = defineProps<{ index: number; goods: Goods | undefined; dpr: number }>()

const product = computed(() => stories[props.index]!.product)
const lane = computed(() => lanes.value[props.index]!)
const pieces = computed(() => order.value[product.value.id] ?? 0)

// ---- drawing

const picture = useTemplateRef<HTMLCanvasElement>('picture')
let isVisible = true
let frame = 0
/** When each ordered piece was put on the shelf, so that it can drop in. */
let born: number[] = []

const FALL = 460
const bounce = (k: number): number => {
  const p = Math.min(1, Math.max(0, k))
  if (p < 0.6) return 1 - (p / 0.6) ** 2
  const q = (p - 0.6) / 0.4

  return 0.07 * (1 - (2 * q - 1) ** 2)
}

const draw = (time: number): void => {
  frame = 0
  const context = picture.value?.getContext('2d')
  const { goods, dpr } = props
  if (!context || !goods) return

  const { lane: height, line } = layout.value
  const w = Math.round(width.value * dpr)
  const h = Math.round(height * dpr)
  if (context.canvas.width !== w || context.canvas.height !== h) {
    context.canvas.width = w
    context.canvas.height = h
  }
  context.clearRect(0, 0, w, h)
  const floor = (h * 1.16) / 1.6

  context.fillStyle = '#12281a'
  for (let hour = OPEN; hour <= 46; hour++) {
    const x = place(hour)
    if ((hour > CLOSE && hour < 24 + OPEN) || x < 0 || x > width.value) continue
    context.globalAlpha = hour % 2 ? 0.05 : 0.11
    context.fillRect(Math.round(x * dpr), 0, Math.max(1, dpr), (h * 1.244) / 1.6)
  }
  context.globalAlpha = 1

  let coming = 0
  const pieces = lane.value.marks
    .map((mark) => ({ ...mark, x: place(mark.t), order: mark.kind === 'coming' ? coming++ : -1 }))
    .filter((p) => p.x > -70 && p.x < width.value + 70)
  const look = (n: number) => goods.looks[n % goods.looks.length]!

  // Soft shadows first; where pieces stand close, each one casts less.
  for (const [i, p] of pieces.entries()) {
    if (p.kind !== 'stock' && p.kind !== 'coming') continue
    const gap = p.x - (pieces[i - 1]?.x ?? -999)
    const fall = p.order < 0 ? 0 : bounce((time - (born[p.order] ?? 0)) / FALL)
    context.globalAlpha = Math.min(1, Math.max(0.22, (gap * dpr) / look(p.n).width)) * (1 - fall)
    context.drawImage(goods.shade.picture, p.x * dpr + goods.shade.left, floor - goods.shade.top)
  }

  let isMoving = false
  const newest = pieces.filter((p) => p.kind === 'sold').at(-1)

  // From the far end to the near one: the next piece to be sold stands in front.
  for (const p of pieces.reverse()) {
    const { item, ghost, outline, cut, pad, left, top } = look(p.n)
    const x = Math.round(p.x * dpr + left)
    let y = Math.round(floor - top)
    const isFull = p.kind === 'stock' || p.kind === 'coming'

    if (!isFull) {
      context.globalAlpha = 1
      context.globalCompositeOperation = 'destination-out'
      context.drawImage(cut, x - pad, y - pad)
      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = p.kind === 'sold' ? 0.86 : 1
      context.drawImage(p.kind === 'sold' ? ghost : outline, x - pad, y - pad)
    }

    const past = (line - p.x) / 26
    context.globalAlpha = isFull ? 1 : p.kind === 'sold' && past < 1 ? 1 - past : 0
    if (p.order >= 0) {
      const k = (time - (born[p.order] ?? 0)) / FALL
      if (k < 1) isMoving = true
      y -= Math.round(bounce(k) * h * 0.8)
      context.globalAlpha = Math.min(1, Math.max(0, k * 4))
    }
    if (context.globalAlpha > 0) context.drawImage(item, x, y)
  }

  if (newest) {
    const past = (line - newest.x) / 44
    const { tag } = goods
    context.globalAlpha = Math.max(0, 1 - past ** 2)
    context.drawImage(tag, line * dpr - tag.width - 8 * dpr, (10 + 14 * (1 - past)) * dpr)
  }
  context.globalAlpha = 1
  if (isMoving) frame = requestAnimationFrame(draw)
}

const redraw = (): void => {
  if (isVisible && !frame) frame = requestAnimationFrame(draw)
}

watch(pieces, (count, before) => {
  const time = performance.now()
  born = Array.from({ length: count }, (_, i) =>
    i < before ? (born[i] ?? 0) : isCalm ? 0 : time + Math.min(700, (i - before) * 26),
  )
})
watch([lanes, layout, width, () => props.goods], redraw, { flush: 'post' })

let watcher: IntersectionObserver | undefined
onMounted(() => {
  watcher = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry?.isIntersecting ?? true
      redraw()
    },
    { rootMargin: '400px' },
  )
  if (picture.value) watcher.observe(picture.value)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  cancelAnimationFrame(frame)
})

// ---- words

const note = computed(() => {
  const { emptyAt, lack, lackOn, left } = lane.value
  const { unit } = product.value

  if (isOver.value) {
    const missed = lane.value.marks.filter((m) => m.kind === 'missed' && dayOf(m.t) === 1).length

    return missed
      ? { text: `${missed} xaridorga yetmadi`, at: 1, isBad: true }
      : { text: 'Hammaga yetdi', at: 1, isBad: false }
  }
  if (lack === 0) {
    const tomorrow = stories[props.index]!.usual[1].reduce((a, b) => a + b, 0)
    const days = Math.floor((left + (isBrought.value ? 0 : pieces.value)) / tomorrow)
    const text =
      days > 1
        ? `${days} kunga yetadi`
        : left === 0 && !isBrought.value
          ? 'Ertalab yangisi keladi'
          : 'Kechgacha yetadi'

    return { text, at: 1, isBad: false }
  }

  const missing = `${lack} ${unit} yetmaydi`
  if (emptyAt !== null && emptyAt <= now.value) {
    return { text: 'Tugadi', more: `, yana ${missing}`, at: place(emptyAt), isBad: true }
  }
  const day = lackOn === 1 && dayOf(now.value) === 0 ? 'Ertaga ' : ''
  const isSold = emptyAt !== null && dayOf(emptyAt) === lackOn

  return {
    text: isSold ? `${day}${aboutText(emptyAt)} da tugaydi` : `${day}umuman yo‘q`,
    more: `, ${missing}`,
    at: place(isSold ? emptyAt : 24 + OPEN),
    isBad: true,
  }
})
const from = computed(() => (width.value < 620 ? 212 : Math.max(280, layout.value.line + 6)))
const along = computed(() =>
  Math.min(1, Math.max(0, (note.value.at - from.value) / (width.value - from.value - 8))),
)
</script>

<template>
  <li class="lane" :style="{ height: `${layout.lane}px`, '--strip': `${layout.strip}px` }">
    <canvas ref="picture" aria-hidden="true"></canvas>

    <div
      class="market"
      :style="{ transform: `translateX(${place(CLOSE)}px)`, width: `${layout.night}px` }"
    >
      <p v-if="isBrought" class="count">
        {{ pieces }} <span>{{ product.unit }} olindi</span>
      </p>
      <template v-else>
        <button
          type="button"
          class="less"
          :aria-label="`${product.name}: ${product.pack} ${product.unit} kam`"
          :disabled="pieces === 0"
          @click="setPieces(product, pieces - product.pack)"
        >
          −
        </button>
        <output class="count" :aria-label="`${product.name}, ertaga olinadi`">{{ pieces }}</output>
        <button
          type="button"
          class="more"
          :aria-label="`${product.name}: ${product.pack} ${product.unit} ko‘p`"
          @click="setPieces(product, pieces + product.pack)"
        >
          +
        </button>
        <p class="price">{{ pieces ? `${sum(pieces * product.cost)} so‘m` : 'kerak emas' }}</p>
      </template>
    </div>

    <div class="edge">
      <button
        class="name"
        type="button"
        :style="{ width: `${from - 10}px` }"
        @click="opened = product.id"
      >
        <span class="label">{{ sum(product.price) }}</span>
        <b>{{ product.name }}</b>
        <span class="left">{{ lane.left }} {{ product.unit }}<span class="word"> qoldi</span></span>
      </button>
      <p class="track" :style="{ '--along': along }">
        <span class="note" :class="{ 'is-bad': note.isBad }"
          >{{ note.text }}<span class="word">{{ note.more }}</span></span
        >
      </p>
    </div>
  </li>
</template>
