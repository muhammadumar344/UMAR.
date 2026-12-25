import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readRange } from './range.mts'

const PART = 4
const SIZE = 10 // parts: 0-3, 4-7, 8-9

void test('no range asks for the whole file', () => {
  assert.deepEqual(readRange(null, SIZE, PART), { kind: 'whole' })
  assert.deepEqual(readRange('items=0-1', SIZE, PART), { kind: 'whole' })
})

void test('an open range is answered with what is left of its part', () => {
  assert.deepEqual(readRange('bytes=0-', SIZE, PART), { kind: 'part', part: 0, start: 0, end: 3 })
  assert.deepEqual(readRange('bytes=5-', SIZE, PART), { kind: 'part', part: 1, start: 5, end: 7 })
  assert.deepEqual(readRange('bytes=9-', SIZE, PART), { kind: 'part', part: 2, start: 9, end: 9 })
})

void test('the first question of Safari: two bytes', () => {
  assert.deepEqual(readRange('bytes=0-1', SIZE, PART), { kind: 'part', part: 0, start: 0, end: 1 })
})

void test('a range over several parts ends where the first part ends', () => {
  assert.deepEqual(readRange('bytes=2-9', SIZE, PART), { kind: 'part', part: 0, start: 2, end: 3 })
  assert.deepEqual(readRange('bytes=8-999', SIZE, PART), {
    kind: 'part',
    part: 2,
    start: 8,
    end: 9,
  })
})

void test('the last bytes of the file', () => {
  assert.deepEqual(readRange('bytes=-1', SIZE, PART), { kind: 'part', part: 2, start: 9, end: 9 })
  // the tail begins in part 1, so that is what is sent first
  assert.deepEqual(readRange('bytes=-5', SIZE, PART), { kind: 'part', part: 1, start: 5, end: 7 })
  assert.deepEqual(readRange('bytes=-99', SIZE, PART), { kind: 'part', part: 0, start: 0, end: 3 })
})

void test('what the file does not have', () => {
  for (const header of [
    'bytes=10-',
    'bytes=12-20',
    'bytes=5-2',
    'bytes=-0',
    'bytes=-',
    'bytes=a-b',
  ])
    assert.deepEqual(readRange(header, SIZE, PART), { kind: 'impossible' }, header)
  assert.deepEqual(readRange('bytes=0-', 0, PART), { kind: 'impossible' })
})
