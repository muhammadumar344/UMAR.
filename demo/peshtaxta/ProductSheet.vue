<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { DAYS, weekday } from './clock.ts'
import { expectedOn, quantile } from './forecast.ts'
import { som, sum } from './money.ts'
import { gainOf } from './order.ts'
import { isBrought, needs, opened, order, setPieces, stories } from './state.ts'

const pictures = import.meta.glob<string>('./img/*.webp', { eager: true, import: 'default' })

const sheet = useTemplateRef<HTMLDialogElement>('sheet')
const index = computed(() => stories.findIndex((s) => s.product.id === opened.value))
const story = computed(() => stories[Math.max(0, index.value)]!)
const product = computed(() => story.value.product)
const need = computed(() => needs.value[Math.max(0, index.value)]!)
const pieces = computed(() => order.value[product.value.id] ?? 0)

watch(opened, async (id) => {
  await nextTick()
  if (id) sheet.value?.showModal()
  else sheet.value?.close()
})

const dayName = DAYS[weekday(1)] ?? ''

/** The last eight days of the week that tomorrow is. */
const past = computed(() =>
  story.value.history
    .filter((d) => weekday(d.day) === weekday(1))
    .slice(-8)
    .map((d) => d.byHour.reduce((a, b) => a + b, 0)),
)
const expected = computed(() => Math.round(expectedOn(story.value.habit, 1)))
const low = computed(() => quantile(story.value.chances, 0.1))
const high = computed(() => quantile(story.value.chances, 0.9))
const have = computed(() => need.value.left + pieces.value)

const top = computed(() => Math.max(...past.value, high.value, have.value) * 1.16)
const tall = (n: number): string => `${(n / top.value) * 100}%`

/** Average day with this many on the shelf: people who find none, and pieces left at closing. */
const away = computed(() =>
  Math.round(story.value.chances.reduce((s, p, n) => s + p * Math.max(0, n - have.value), 0)),
)
const over = computed(() =>
  Math.round(story.value.chances.reduce((s, p, n) => s + p * Math.max(0, have.value - n), 0)),
)

const change = (gain: number): string => som(Math.round(Math.abs(gain) / 100) * 100)
const why = computed(() => {
  const { pack, unit } = product.value
  const more = gainOf(need.value, pieces.value + pack, pieces.value)
  const next = `Yana ${pack} ${unit} olsangiz, foyda ${change(more)} ${more > 0 ? 'ko‘payadi' : 'kamayadi'}.`

  if (pieces.value === 0) return next
  const last = gainOf(need.value, pieces.value, Math.max(0, pieces.value - pack))

  return `Oxirgi ${pack} ${unit} foydaga ${change(last)} ${last > 0 ? 'qo‘shadi' : 'zarar qiladi'}. ${next}`
})
</script>

<template>
  <dialog
    ref="sheet"
    class="sheet"
    aria-labelledby="sheet-name"
    @close="opened = null"
    @click.self="sheet?.close()"
  >
    <div v-if="opened" class="card">
      <div class="stand">
        <img :src="pictures[`./img/${product.id}.webp`]" alt="" />
        <span class="label">{{ som(product.price) }}</span>
        <button type="button" class="close" aria-label="Yopish" @click="sheet?.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </div>

      <div class="words">
        <h2 id="sheet-name">{{ product.name }}</h2>
        <p>
          Bozorda {{ sum(product.cost) }}, sizda {{ sum(product.price) }}. Har
          {{ product.unit === 'kg' ? 'kilosidan' : 'donasidan' }}
          {{ som(product.price - product.cost) }} qoladi.
        </p>

        <div class="choose">
          <p>
            <b>{{ pieces }} {{ product.unit }}</b>
            <span>{{ isBrought ? 'bozordan olindi' : 'ertaga bozordan' }}</span>
          </p>
          <template v-if="!isBrought">
            <button
              type="button"
              :aria-label="`${product.pack} ${product.unit} kam`"
              :disabled="pieces === 0"
              @click="setPieces(product, pieces - product.pack)"
            >
              −
            </button>
            <button
              type="button"
              :aria-label="`${product.pack} ${product.unit} ko‘p`"
              @click="setPieces(product, pieces + product.pack)"
            >
              +
            </button>
          </template>
        </div>
        <p>{{ why }}</p>

        <h3>So‘nggi sakkiz {{ dayName }} va ertaga</h3>
        <p class="keys">
          <span class="key"
            ><i class="dash"></i>javonda bo‘ladi: {{ have }} {{ product.unit }}</span
          >
          <span class="key"><i class="over"></i>yetmay qolgan bo‘lardi</span>
        </p>
        <div class="plot">
          <span class="line" :style="{ bottom: tall(have) }"></span>
          <ol>
            <li v-for="(n, i) in past" :key="i">
              <span class="bar" :style="{ height: tall(n) }">
                <i v-if="n > have" :style="{ height: `${((n - have) / n) * 100}%` }"></i>
              </span>
              <span class="value" :style="{ bottom: tall(n) }">{{ n }}</span>
              <span class="hidden">
                {{ product.unit }} sotilgan, {{ past.length - i }} hafta oldin
              </span>
            </li>
            <li class="next">
              <span class="range" :style="{ bottom: tall(low), height: tall(high - low) }"></span>
              <span class="mean" :style="{ bottom: tall(expected) }"></span>
              <span class="value" :style="{ bottom: tall(high) }">{{ low }}–{{ high }}</span>
              <span class="hidden">{{ product.unit }} kutilmoqda, ertaga</span>
            </li>
          </ol>
        </div>
        <p class="feet" aria-hidden="true">
          <span>8 hafta oldin</span><span>o‘tgan {{ dayName }}</span
          ><span>ertaga</span>
        </p>
        <p class="result">
          <template v-if="away && over">
            Kun gavjum kelsa yetmaydi, sokin kelsa ortib qoladi: o‘rtacha {{ away }}
            {{ product.unit }} yetmaydi, {{ over }} {{ product.unit }} ortadi.
          </template>
          <template v-else-if="away">
            Ertaga taxminan {{ away }} {{ product.unit }} yetmaydi.
          </template>
          <template v-else>
            Hammaga yetadi, kun oxirida taxminan {{ over }} {{ product.unit }} qoladi{{
              product.fresh ? ' va tashlab yuboriladi' : ''
            }}.
          </template>
        </p>
      </div>
    </div>
  </dialog>
</template>
