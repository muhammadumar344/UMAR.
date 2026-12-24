import { computed, ref, shallowRef } from 'vue'
import { CLOSE, createBelt, dayOf, FIRST, LAST, MARKET } from './clock.ts'
import { chances, expectedBetween, expectedOn, learn, pace, ratesOn, trial } from './forecast.ts'
import { readLane, seen, type Lane } from './lane.ts'
import { costOf, gainOf, orderFor, planSteps, type Need, type Order } from './order.ts'
import { PRODUCTS, type Product } from './products.ts'
import { createShop } from './shop.ts'

/** The moment the sample shop opens on: Thursday, 14:20. */
export const START = 14 + 1 / 3

const shop = createShop(PRODUCTS, 1)

export const stories = PRODUCTS.map((product) => {
  const history = shop.history.get(product.id) ?? []
  const habit = learn(history)

  return {
    product,
    history,
    habit,
    wants: shop.wants.get(product.id) ?? [],
    usual: [ratesOn(habit, 0), ratesOn(habit, 1)] as const,
    chances: chances(expectedOn(habit, 1), habit.spread),
    trial: trial(history),
  }
})

export const now = ref(START)
export const setNow = (t: number): void => {
  now.value = Math.min(LAST, Math.max(FIRST, t))
}

/** Pieces an hour, corrected by how the day is going so far. */
const ratesAt = (t: number): (readonly [readonly number[], readonly number[]])[] => {
  const day = dayOf(t) === 0 ? 0 : 1
  const open = day * 24

  const soFar = stories.map(({ wants, usual }) => {
    const { count, done } = seen(wants, usual, t)
    const earlier = wants.filter((w) => w < open).length

    return {
      actual: Math.max(0, count + done - earlier),
      expected: expectedBetween(usual[day], FIRST, t - open),
    }
  })
  const all = soFar.reduce(
    (s, p) => ({ actual: s.actual + p.actual, expected: s.expected + p.expected }),
    { actual: 0, expected: 0 },
  )
  const guess = pace(all.actual, all.expected, 1, 40)

  return stories.map(({ usual }, i) => {
    const k = pace(soFar[i]?.actual ?? 0, soFar[i]?.expected ?? 0, guess)
    const busy = usual[day].map((r) => r * k)

    return day === 0 ? [busy, usual[1]] : [usual[0], busy]
  })
}

const readAt = (t: number, order: Order): Lane[] => {
  const rates = ratesAt(t)

  return stories.map(({ product, wants, usual }, i) =>
    readLane({
      product,
      wants,
      rates: rates[i] ?? usual,
      now: t,
      brought: order[product.id] ?? 0,
    }),
  )
}

// ---- the order for tomorrow

/** Money for the market; null means "as much as is worth it". */
export const money = ref<number | null>(null)
const byHand = shallowRef<Order>({})

// Tonight's leftovers as text, so that the plan is only redone when one of them changes.
const leftovers = computed(() =>
  readAt(Math.min(now.value, CLOSE), {})
    .map((lane) => lane.tomorrow)
    .join(),
)
export const needs = computed<Need[]>(() => {
  const left = leftovers.value.split(',').map(Number)

  return stories.map((s, i) => ({ product: s.product, left: left[i] ?? 0, chances: s.chances }))
})
export const steps = computed(() => planSteps(needs.value))
export const enough = computed(() => steps.value.at(-1)?.costSoFar ?? 0)

export const order = computed<Order>(() => ({
  ...orderFor(steps.value, money.value ?? Infinity),
  ...byHand.value,
}))
export const cost = computed(() => costOf(PRODUCTS, order.value))
export const gain = computed(() =>
  needs.value.reduce((s, need) => s + gainOf(need, order.value[need.product.id] ?? 0), 0),
)
/** After the market trip the order is history. */
export const isBrought = computed(() => now.value >= MARKET)
export const isOver = computed(() => now.value >= LAST - 0.01)

export const setMoney = (value: number): void => {
  byHand.value = {}
  money.value = value >= enough.value ? null : value
}
export const setPieces = (product: Product, pieces: number): void => {
  if (isBrought.value) return
  byHand.value = { ...byHand.value, [product.id]: Math.max(0, Math.min(400, pieces)) }
}
export const useBest = (): void => {
  byHand.value = {}
  money.value = null
}
export const isByHand = computed(() => Object.keys(byHand.value).length > 0)

// ---- the shelf

export const lanes = computed(() => readAt(now.value, order.value))

/** Takings, takings on a usual day by this time, and people who left with nothing. */
export const day = computed(() => {
  const today = dayOf(now.value + 2) === 0 ? 0 : 1
  let taken = 0
  let usual = 0
  let away = 0

  for (const [i, { product, usual: rates }] of stories.entries()) {
    for (const mark of lanes.value[i]?.marks ?? []) {
      if (mark.t > now.value || dayOf(mark.t) !== today) continue
      if (mark.kind === 'sold') taken += product.price
      if (mark.kind === 'missed') away++
    }
    usual += expectedBetween(rates[today], FIRST, now.value - today * 24) * product.price
  }

  return { today, taken, usual, away }
})

export const width = ref(1200)

export interface Layout {
  /** Where "now" is, from the left edge. */
  line: number
  /** Pixels for one open hour and for the closed night. */
  hour: number
  night: number
  /** Height of one shelf, and of the white strip on its edge. */
  lane: number
  strip: number
}

const STRIP = 0.228

export const layout = computed<Layout>(() => {
  const w = width.value
  const sized = (line: number, hour: number, night: number, lane: number): Layout => ({
    line,
    hour,
    night,
    lane,
    strip: Math.round(lane * STRIP),
  })

  if (w < 620) return sized(Math.round(w * 0.2), 21, 104, 126)
  if (w < 1000) return sized(Math.round(w * 0.22), 36, 140, 132)

  return sized(Math.round(Math.min(340, w * 0.22)), Math.min(64, (w - 300) / 22.5), 150, 140)
})
export const belt = computed(() => createBelt(layout.value.hour, layout.value.night))
/** Pixels from the left edge for a moment. */
export const place = (t: number): number =>
  layout.value.line + belt.value.x(t) - belt.value.x(now.value)

/** The product whose details are open. */
export const opened = ref<string | null>(null)
