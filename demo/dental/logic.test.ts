import assert from 'node:assert/strict'
import { test } from 'node:test'
import { freeSlots, recommend, toothName } from './logic.ts'

// 2026-03-02 is a Monday, 2026-03-08 a Sunday.
const monday = (hour: number, minute = 0): Date => new Date(2026, 2, 2, hour, minute)

void test('never offers an hour that has already passed today', () => {
  const slots = freeSlots(monday(0), monday(14, 30))
  assert.ok(slots.length > 0)
  assert.ok(
    slots.every((slot) => slot >= '15:30'),
    slots.join(),
  )
})

void test('offers nothing today once the clinic is closing', () => {
  assert.deepEqual(freeSlots(monday(0), monday(19, 5)), [])
})

void test('is closed on Sunday and on days gone by', () => {
  assert.deepEqual(freeSlots(new Date(2026, 2, 8), monday(9)), [])
  assert.deepEqual(freeSlots(new Date(2026, 2, 1), monday(9)), [])
})

void test('gives the same slots for the same day every time', () => {
  const day = new Date(2026, 2, 5)
  assert.deepEqual(freeSlots(day, monday(9)), freeSlots(day, monday(10)))
})

void test('names teeth by jaw, side and kind', () => {
  assert.equal(toothName(11), 'Yuqori o‘ng, markaziy kurak tish')
  assert.equal(toothName(36), 'Pastki chap, birinchi katta oziq tish')
  assert.equal(toothName(48), 'Pastki o‘ng, aql tishi')
})

void test('advice depends on which tooth it is', () => {
  assert.equal(recommend(36, 'constant').service, 'Kanal davolash')
  assert.equal(recommend(38, 'constant').service, 'Aql tishini olish')
  assert.equal(recommend(11, 'broken').service, 'Estetik restavratsiya')
  assert.equal(recommend(46, 'broken').service, 'Toj qo‘yish')
  assert.ok(recommend(36, 'constant').from > recommend(11, 'constant').from)
})

void test('a missing wisdom tooth does not get sold an implant', () => {
  assert.equal(recommend(18, 'missing').service, 'Ko‘rik')
  assert.equal(recommend(16, 'missing').service, 'Implant')
})
