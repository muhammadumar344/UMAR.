import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  address,
  change,
  count,
  DELIVERY,
  emptyCart,
  gates,
  listed,
  MOST,
  places,
  said,
  sum,
  total,
} from './order.ts'

void test('the address is a sentence people would say', () => {
  assert.equal(said('kok', null), 'Ko‘k darvoza')
  assert.equal(said('kok', 'dorixona'), 'Dorixonadan o‘ngga, ko‘k darvoza')
  assert.equal(said('tilla', 'choyxona'), 'Choyxonadan to‘g‘riga, tilla rang darvoza')
  assert.equal(said('anor', 'chinor'), 'Chinordan chapga, anor rang darvoza')
})

void test('every landmark leads another way, every gate sounds different', () => {
  assert.equal(new Set(places.map((p) => p.way)).size, places.length)
  assert.equal(new Set(gates.map((g) => g.said)).size, gates.length)
})

void test('words keep their keys when the choice changes', () => {
  const a = address('kok', 'chinor').map((w) => w.key)
  const b = address('yashil', 'dorixona').map((w) => w.key)
  assert.deepEqual(a, b)
  assert.deepEqual(
    address('kok', null).map((w) => w.key),
    ['colour', 'gate'],
  )
})

void test('the cart stays between nothing and the most one courier carries', () => {
  let cart = change(emptyCart, 'osh', -1)
  assert.equal(cart.osh, 0)
  for (let i = 0; i < 20; i++) cart = change(cart, 'somsa', 1)
  assert.equal(cart.somsa, MOST)
  assert.equal(count(cart), MOST)
  assert.equal(emptyCart.somsa, 0)
})

void test('delivery is added once, and not to an empty cart', () => {
  assert.equal(total(emptyCart), 0)
  const cart = change(change(emptyCart, 'osh', 1), 'somsa', 2)
  assert.equal(total(cart), 42000 + 2 * 8000 + DELIVERY)
})

void test('the order reads like a list', () => {
  assert.equal(listed(emptyCart), '')
  const one = change(emptyCart, 'osh', 1)
  assert.equal(listed(one), 'osh')
  const two = change(one, 'somsa', 2)
  assert.equal(listed(two), 'osh va 2 ta somsa')
  assert.equal(listed(change(two, 'choy', 1)), 'osh, 2 ta somsa va ko‘k choy')
})

void test('sums are written in groups of three', () => {
  assert.equal(sum(9000), '9\u00a0000')
  assert.equal(sum(1139000), '1\u00a0139\u00a0000')
  assert.equal(sum(500), '500')
})
