import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  atLeast,
  chances,
  expectedBetween,
  expectedOn,
  learn,
  pace,
  quantile,
  ratesOn,
  trial,
} from './forecast.ts'
import { PRODUCTS } from './products.ts'
import { createShop } from './shop.ts'

const SEEDS = [1, 2, 3, 4, 5, 6]
const total = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0)
const close = (a: number, b: number, by: number): void => {
  assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`)
}

void test('the same seed gives the same shop', () => {
  assert.deepEqual(createShop(PRODUCTS, 7), createShop(PRODUCTS, 7))
})

void test('the forecast finds the weekly habit without being told about it', () => {
  // Rice sells 1.6 times better on a Thursday; averaged over shops to remove luck.
  const factors = SEEDS.map((seed) => {
    const habit = learn(createShop(PRODUCTS, seed).history.get('guruch') ?? [])

    return (habit.week[3] ?? 0) / (habit.week[0] ?? 1)
  })

  assert.ok(total(factors) / factors.length > 1.35, String(factors))
})

void test('the level is close to what the shop really sells', () => {
  for (const seed of SEEDS) {
    const shop = createShop(PRODUCTS, seed)

    for (const p of PRODUCTS.filter((q) => q.perDay >= 10)) {
      const week = total(
        Array.from({ length: 7 }, (_, d) => expectedOn(learn(shop.history.get(p.id) ?? []), d)),
      )
      const real = p.perDay * total(p.week)

      close(week / real, 1, 0.2)
    }
  }
})

void test('hours of a day add up to the day', () => {
  const habit = learn(createShop(PRODUCTS, 1).history.get('non') ?? [])
  const rates = ratesOn(habit, 1)

  close(total(habit.share), 1, 1e-9)
  close(expectedBetween(rates, 8, 22), expectedOn(habit, 1), 1e-9)
  close(
    expectedBetween(rates, 8, 14.25) + expectedBetween(rates, 14.25, 22),
    expectedOn(habit, 1),
    1e-9,
  )
  assert.equal(expectedBetween(rates, 22, 32), 0)
})

void test('chances add up to one and keep the average', () => {
  for (const mean of [0.4, 6, 44]) {
    const list = chances(mean, 0.15)

    close(total(list), 1, 1e-6)
    close(total(list.map((p, k) => p * k)), mean, mean * 1e-3)
    close(atLeast(list)[0] ?? 0, 1, 1e-9)
    assert.ok(quantile(list, 0.1) <= mean && quantile(list, 0.9) >= mean)
  }
  assert.deepEqual(chances(0, 0.15), [1])
})

void test('a busy morning raises the forecast, but one sale does not', () => {
  assert.equal(pace(0, 0), 1)
  assert.ok(pace(1, 0.5) < 1.1)
  assert.ok(pace(60, 40) > 1.3)
  assert.ok(pace(20, 40) < 0.7)
})

void test('the forecast misses by less than repeating yesterday', () => {
  for (const seed of SEEDS) {
    const { history } = createShop(PRODUCTS, seed)
    const trials = PRODUCTS.map((p) => trial(history.get(p.id) ?? []))
    const forecast = total(trials.map((t) => t.forecast))
    const yesterday = total(trials.map((t) => t.yesterday))

    assert.ok(forecast < yesterday * 0.92, `shop ${seed}: ${forecast} against ${yesterday}`)
  }
})
