<script setup lang="ts">
import { computed, ref } from 'vue'
import { about, som, sum } from './money.ts'
import { stories } from './state.ts'

const pictures = import.meta.glob<string>('./img/*.webp', { eager: true, import: 'default' })

/** Average miss a day, in money, most expensive first. */
const rows = stories
  .map(({ product, trial }) => ({
    product,
    before: trial.yesterday * product.price,
    after: trial.forecast * product.price,
  }))
  .sort((a, b) => b.before - a.before)

const total = (key: 'before' | 'after'): number => rows.reduce((s, r) => s + r[key], 0)
const less = Math.round((1 - total('after') / total('before')) * 100)

const highest = Math.max(...rows.map((r) => Math.max(r.before, r.after)))
const step =
  [5, 10, 20, 25, 40, 50, 100].map((k) => k * 1000).find((s) => highest / s <= 4) ?? 200000
const most = Math.ceil(highest / step) * step
const ticks = Array.from({ length: most / step + 1 }, (_, i) => i * step)
const at = (money: number): string => `${(money / most) * 100}%`

const pointed = ref<string | null>(null)
const note = computed(() => rows.find((r) => r.product.id === pointed.value))
</script>

<template>
  <section id="aniqlik" class="sure">
    <div class="words">
      <h2>Kechagini takrorlashdan ko‘ra {{ less }}% kam adashadi</h2>
      <p>
        So‘nggi 28 kunning har biri faqat undan oldingi kunlarga qarab qayta hisoblandi va haqiqiy
        savdo bilan solishtirildi. Shu hafta kunida odatda qancha ketgani, qaysi soatda ketgani va
        bugungi savdoning tezligi hisobga olinadi.
      </p>
      <p>Bu namuna do‘kon: savdo tarixi o‘ylab topilgan, hisob esa haqiqiy.</p>
    </div>

    <figure>
      <figcaption>
        <b>Bir kunda o‘rtacha necha so‘mlik mahsulotga adashilgan</b>
        <span class="key"><i class="ring"></i>kechagisi takrorlansa</span>
        <span class="key"><i class="dot"></i>Peshtaxta bashorati</span>
      </figcaption>
      <ol @pointerleave="pointed = null">
        <li
          v-for="{ product, before, after } in rows"
          :key="product.id"
          tabindex="0"
          @pointerenter="pointed = product.id"
          @focus="pointed = product.id"
          @blur="pointed = null"
        >
          <img :src="pictures[`./img/${product.id}.webp`]" alt="" loading="lazy" />
          <span class="who">{{ product.name }}</span>
          <span class="hidden">
            : kechagisi takrorlansa {{ som(about(before)) }}, bashoratda {{ som(about(after)) }}
          </span>
          <span class="way" aria-hidden="true">
            <i v-for="t in ticks" :key="t" class="tick" :style="{ left: at(t) }"></i>
            <i
              class="saved"
              :style="{ left: at(Math.min(before, after)), width: at(Math.abs(before - after)) }"
            ></i>
            <i class="ring" :style="{ left: at(before) }"></i>
            <i class="dot" :style="{ left: at(after) }"></i>
            <span
              v-if="note?.product.id === product.id"
              class="tip"
              :style="{ left: at(Math.max(before, after)) }"
            >
              {{ sum(about(after)) }} / {{ sum(about(before)) }}
            </span>
          </span>
        </li>
      </ol>
      <p class="ticks" aria-hidden="true">
        <span v-for="t in ticks" :key="t" :style="{ left: at(t) }">{{ sum(t) }}</span>
      </p>
    </figure>
  </section>
</template>
