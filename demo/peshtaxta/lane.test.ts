import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CLOSE, FIRST, LAST, MARKET } from './clock.ts'
import { learn, ratesOn } from './forecast.ts'
import { readLane, whenWanted } from './lane.ts'
import { PRODUCTS } from './products.ts'
import { createShop } from './shop.ts'

const shop = createShop(PRODUCTS, 1)
const lanes = PRODUCTS.map((product) => {
  const habit = learn(shop.history.get(product.id) ?? [])

  return {
    product,
    wants: shop.wants.get(product.id) ?? [],
    rates: [ratesOn(habit, 0), ratesOn(habit, 1)] as const,
  }
})

void test('every customer is on the shelf once, in order', () => {
  for (const lane of lanes) {
    for (const now of [FIRST, 14.3, CLOSE, MARKET, 40]) {
      const { marks } = readLane({ ...lane, now, brought: 10 })

      for (const [i, mark] of marks.entries()) {
        assert.equal(mark.n, i)
        assert.ok(mark.t >= (marks[i - 1]?.t ?? 0), `${lane.product.id} at ${now}`)
        assert.equal(mark.t <= now, mark.kind === 'sold' || mark.kind === 'missed')
      }
    }
  }
})

void test('pieces are never invented or lost', () => {
  for (const lane of lanes) {
    const { product } = lane

    for (let now = FIRST; now <= LAST; now += 0.7) {
      const read = readLane({ ...lane, now, brought: 7 })
      const sold = read.marks.filter((m) => m.kind === 'sold').length
      const had = product.start + (now >= MARKET ? 7 : 0)

      if (!product.fresh || now < CLOSE) assert.equal(sold + read.left, had, product.id)
      assert.ok(read.left >= 0)
    }
  }
})

void test('bread left at closing time is gone in the morning', () => {
  const bread = lanes.find((l) => l.product.id === 'non')
  assert.ok(bread)
  const plenty = { ...bread, product: { ...bread.product, start: 500 } }

  assert.ok(readLane({ ...plenty, now: CLOSE - 0.01, brought: 9 }).left > 400)
  assert.equal(readLane({ ...plenty, now: CLOSE - 0.01, brought: 9 }).tomorrow, 0)
  assert.equal(readLane({ ...plenty, now: MARKET, brought: 9 }).left, 9)
})

void test('an empty shelf is announced before it happens', () => {
  const bread = lanes.find((l) => l.product.id === 'non')
  assert.ok(bread)
  const short = { ...bread, product: { ...bread.product, start: 20 } }
  const read = readLane({ ...short, now: 9, brought: 0 })

  assert.ok(read.emptyAt !== null && read.emptyAt > 9 && read.emptyAt < CLOSE)
  assert.ok(read.lack > 10)
  assert.equal(
    readLane({ ...short, now: 9, brought: 0 }).marks.filter((m) => m.kind === 'stock').length,
    read.left,
  )
})

void test('at night an empty shelf waits for the morning load', () => {
  const bread = lanes.find((l) => l.product.id === 'non')
  assert.ok(bread)
  const night = readLane({ ...bread, now: 29, brought: 20 })

  assert.equal(night.left, 0)
  assert.ok(night.lack > 0 && night.emptyAt !== null && night.emptyAt > MARKET)
  assert.equal(readLane({ ...bread, now: 29, brought: 0 }).emptyAt, 29)
})

void test('pieces glide: nothing jumps at the moment somebody buys', () => {
  for (const lane of lanes) {
    for (const at of lane.wants) {
      const before = readLane({ ...lane, now: at - 1e-6, brought: 6 }).marks
      const after = readLane({ ...lane, now: at + 1e-6, brought: 6 }).marks

      for (const mark of after.slice(0, before.length)) {
        const old = before[mark.n]
        assert.ok(old && Math.abs(mark.t - old.t) < 0.02, `${lane.product.id} ${at} ${mark.n}`)
      }
    }
  }
})

void test('time of the next customers follows the busy hours', () => {
  const rates = [[0, 0, 4, ...Array<number>(11).fill(1)], Array<number>(14).fill(1)] as const

  assert.equal(whenWanted(rates, 8, 2), 10.5)
  assert.equal(whenWanted(rates, 10.5, 2), 11)
  assert.equal(whenWanted(rates, 21, 2), 33)
  assert.equal(whenWanted(rates, 21, 99), Infinity)
})
