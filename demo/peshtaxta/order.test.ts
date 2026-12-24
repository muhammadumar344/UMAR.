import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atLeast, chances } from './forecast.ts'
import { costOf, gainOf, orderFor, planSteps, type Need } from './order.ts'
import { PRODUCTS } from './products.ts'

const product = (id: string) => {
  const found = PRODUCTS.find((p) => p.id === id)
  assert.ok(found)

  return found
}
const need = (id: string, mean: number, left = 0): Need => ({
  product: product(id),
  left,
  chances: chances(mean, 0.12),
})
const needs = [need('non', 42), need('sut', 15, 2), need('guruch', 7, 3), need('shakar', 7, 14)]

void test('a pack is brought only while it is expected to earn something', () => {
  const steps = planSteps(needs)

  assert.ok(steps.length > 5)
  assert.ok(steps.every((s) => s.gain > 0))
  for (const n of needs) {
    const pieces = steps.filter((s) => s.id === n.product.id).reduce((a, s) => a + s.pieces, 0)
    const { pack } = n.product

    assert.ok(gainOf(n, pieces + pack, pieces) <= 0, `${n.product.id}: one more pack still earns`)
  }
})

void test('the money goes to the best use first', () => {
  const steps = planSteps(needs)
  const worth = steps.map((s) => s.gain / s.cost)

  assert.deepEqual(
    worth,
    [...worth].sort((a, b) => b - a),
  )
})

void test('the order never costs more than the money at hand, and more money never removes a pack', () => {
  const steps = planSteps(needs)
  let before = orderFor(steps, 0)

  assert.deepEqual(before, {})
  for (let money = 0; money <= 1_000_000; money += 7_000) {
    const order = orderFor(steps, money)

    assert.ok(costOf(PRODUCTS, order) <= money)
    for (const id of Object.keys(before)) assert.ok((order[id] ?? 0) >= (before[id] ?? 0))
    before = order
  }
})

void test('stock that lasts is not bought again', () => {
  assert.equal(planSteps([need('shakar', 7, 40)]).length, 0)
})

void test('bread is brought with care, because a loaf left over is a loss', () => {
  const bread = need('non', 42)
  const pieces = planSteps([bread]).reduce((a, s) => a + s.pieces, 0)
  const enough = atLeast(bread.chances)[pieces + 1] ?? 0
  const milk = need('sut', 42)
  const milkPieces = planSteps([milk]).reduce((a, s) => a + s.pieces, 0)

  assert.ok(enough > 0.3 && enough < 0.7, `bread runs out on ${enough} of days`)
  assert.ok(milkPieces > pieces, 'milk keeps, so more of it is brought')
})

void test('expected profit matches a simulation', () => {
  const n = need('non', 42)
  const pieces = 45
  const earn = n.product.price - n.product.cost
  const mean = n.chances.reduce(
    (s, p, wanted) =>
      s + p * (Math.min(wanted, pieces) * earn - Math.max(0, pieces - wanted) * n.product.loss),
    0,
  )

  assert.ok(Math.abs(gainOf(n, pieces) - mean) < 1)
})
