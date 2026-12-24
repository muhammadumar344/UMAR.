import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aboutText, clockText, createBelt, LAST, weekday } from './clock.ts'

void test('time can be read as a clock', () => {
  assert.equal(clockText(8), '08:00')
  assert.equal(clockText(33.5), '09:30')
  assert.equal(clockText(29.999), '06:00')
  assert.equal(aboutText(17.86), '17:50')
})

void test('a closed night is narrower on the shelf than an open day', () => {
  const belt = createBelt(50, 150)

  assert.equal(belt.x(8), 0)
  assert.equal(belt.x(22), 700)
  assert.equal(belt.x(32), 850)
  assert.equal(belt.x(27), 775)
})

void test('position and time are two names for the same place', () => {
  const belt = createBelt(37, 120)

  for (let t = 8; t <= LAST; t += 0.13) {
    assert.ok(Math.abs(belt.t(belt.x(t)) - t) < 1e-9, `time ${t}`)
  }
})

void test('the sample day is a Thursday and the next one a Friday', () => {
  assert.equal(weekday(0), 3)
  assert.equal(weekday(1), 4)
  assert.equal(weekday(-56), 3)
})
