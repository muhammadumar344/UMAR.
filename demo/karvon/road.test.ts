import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ease, kmAt, LENGTH, placeAt, STOPS, windAt } from './road.ts'

void test('the road only goes forward', () => {
  const kilometres = STOPS.map(({ km }) => km)
  assert.deepEqual(
    kilometres,
    [...kilometres].sort((a, b) => a - b),
  )
  assert.equal(STOPS.at(-1)?.km, LENGTH)
})

void test('the counter rests at a stop and runs between two', () => {
  assert.equal(kmAt(0), 0)
  assert.equal(kmAt(1), 0)
  assert.equal(kmAt(2), 240)
  assert.equal(kmAt(2.2), 240)
  assert.equal(kmAt(2.5), 358)
  assert.equal(kmAt(3), 475)
  assert.equal(kmAt(6), LENGTH)
})

void test('the name parts give the name', () => {
  for (const { name, parts } of STOPS) assert.equal(parts.join(''), name)
})

void test('the middle of the screen is found among the sections', () => {
  const marks = [
    { top: 0, height: 1500 },
    { top: 1500, height: 2000 },
    { top: 3500, height: 1000 },
  ]
  assert.equal(placeAt(500, marks), 0)
  assert.equal(placeAt(1500, marks), 0.5)
  assert.equal(placeAt(2500, marks), 1)
  assert.equal(placeAt(3500, marks), 1.5)
  assert.equal(placeAt(9000, marks), 2)
})

void test('text is complete while the wind is still', () => {
  for (const at of [1.85, 2, 2.15]) {
    assert.deepEqual(windAt(at, 2), { come: 1, gone: 0 })
    assert.equal(ease(at - 1 < 1 ? at - 1 : at - 2), at < 2 ? 1 : 0)
  }
  assert.equal(windAt(1.6, 2).come, 0)
  assert.equal(windAt(2.4, 2).gone, 1)
  assert.equal(windAt(0, 0).come, 1)
})
