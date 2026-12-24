<script setup lang="ts">
import { computed, ref } from 'vue'
import { som, sum } from './money.ts'
import { PLACES, PRODUCTS, type Place } from './products.ts'
import { cost, order } from './state.ts'

const pictures = import.meta.glob<string>('./img/*.webp', { eager: true, import: 'default' })

const items = computed(() =>
  PRODUCTS.map((product) => ({ product, pieces: order.value[product.id] ?? 0 })).filter(
    (item) => item.pieces > 0,
  ),
)
const places = computed(() =>
  (Object.keys(PLACES) as Place[])
    .map((id) => ({
      id,
      name: PLACES[id],
      items: items.value.filter((item) => item.product.place === id),
    }))
    .filter((place) => place.items.length > 0),
)

const taken = ref(new Set<string>())
const toggle = (id: string): void => {
  if (!taken.value.delete(id)) taken.value.add(id)
}
const paid = computed(() =>
  items.value
    .filter((item) => taken.value.has(item.product.id))
    .reduce((s, item) => s + item.pieces * item.product.cost, 0),
)

const copied = ref<'yes' | 'no' | null>(null)
const copy = async (): Promise<void> => {
  const text = places.value
    .map((place) =>
      [
        `${place.name}:`,
        ...place.items.map(
          ({ product, pieces }) =>
            `${product.name}, ${pieces} ${product.unit}, ${som(pieces * product.cost)}`,
        ),
      ].join('\n'),
    )
    .join('\n\n')

  try {
    await navigator.clipboard.writeText(`${text}\n\nJami: ${som(cost.value)}`)
    copied.value = 'yes'
  } catch {
    copied.value = 'no'
  }
}
</script>

<template>
  <section id="royxat" class="list">
    <header>
      <h2>Bozorda telefonda shu ro‘yxat ochiq turadi</h2>
      <p class="sum">
        <span>{{ paid ? `Olindi: ${som(paid)}` : 'Yoningizda bo‘lsin' }}</span>
        <b>{{ som(cost) }}</b>
      </p>
      <button type="button" @click="copy">Matnini nusxalash</button>
      <p class="copied" role="status">
        <template v-if="copied === 'yes'">Nusxa olindi, Telegramga qo‘ysangiz bo‘ladi.</template>
        <template v-else-if="copied === 'no'">
          Brauzer nusxa olishga ruxsat bermadi. Matnni belgilab oling.
        </template>
      </p>
    </header>

    <p v-if="!places.length">
      Ertaga bozorga borish shart emas. Javondagi pushti ustunda miqdorni o‘zgartirsangiz, ro‘yxat
      shu yerda paydo bo‘ladi.
    </p>
    <ul class="places">
      <li v-for="place in places" :key="place.id" :style="{ '--count': place.items.length }">
        <h3>{{ place.name }}</h3>
        <ul>
          <li v-for="{ product, pieces } in place.items" :key="product.id">
            <button
              type="button"
              :aria-pressed="taken.has(product.id)"
              :aria-label="`${product.name}, ${pieces} ${product.unit}, olindi`"
              @click="toggle(product.id)"
            >
              <span class="stand">
                <img :src="pictures[`./img/${product.id}.webp`]" alt="" loading="lazy" />
                <span v-if="taken.has(product.id)" class="label">olindi</span>
              </span>
              <b>{{ pieces }} {{ product.unit }}</b>
              <span>{{ product.name }}</span>
              <span>{{ sum(pieces * product.cost) }}</span>
            </button>
          </li>
        </ul>
      </li>
    </ul>
  </section>
</template>
