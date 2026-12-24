import assert from 'node:assert/strict'
import { test } from 'node:test'
import { places } from './order.ts'
import {
  afterClip,
  clipOf,
  length,
  minutesLeft,
  type Phase,
  point,
  seenFromAbove,
  stopOf,
  travelled,
} from './ride.ts'

const moving: Phase[] = ['a', 'b', 'branch', 'z']

void test('the ride stops twice to ask and then waits at the gate', () => {
  const seen: Phase[] = ['a']
  let phase: Phase = 'a'
  while (phase !== 'pick') {
    phase = phase === 'cross' ? 'b' : afterClip(phase)
    seen.push(phase)
  }
  assert.deepEqual(seen, ['a', 'cross', 'b', 'branch', 'z', 'pick'])
  assert.equal(afterClip('ready'), 'ready')
})

void test('each landmark has its own piece of film', () => {
  const clips = places.map((p) => clipOf('branch', p.id))
  assert.deepEqual(clips, ['c', 't', 'o'])
  assert.equal(clipOf('cross', 'chinor'), null)
  assert.equal(clipOf('enter', 'chinor'), 'e')
  assert.equal(afterClip('enter'), 'end')
})

void test('metres only grow and end at the length of the way', () => {
  for (const { id } of places) {
    let last = -1
    for (const phase of moving)
      for (const t of [0, 0.3, 0.7, 1]) {
        const m = travelled(phase, id, t)
        assert.ok(m >= last, `${id} ${phase} ${t}`)
        last = m
      }
    assert.equal(last, length(id))
    assert.equal(travelled('pick', id, 0), length(id))
  }
})

void test('minutes fall from seven to one, and to zero only at the gate', () => {
  for (const { id } of places) {
    assert.equal(minutesLeft('ready', id, 0), 7)
    let last = 7
    for (const phase of moving)
      for (let t = 0; t <= 1; t += 0.1) {
        const now = minutesLeft(phase, id, t)
        assert.ok(now <= last && now >= 1)
        last = now
      }
    assert.equal(minutesLeft('pick', id, 0), 1)
    assert.equal(minutesLeft('enter', id, 0), 0)
  }
})

void test('from above he follows the road and then the right way', () => {
  assert.deepEqual(seenFromAbove('ready', 'chinor', 0), { way: 'm', at: 0 })
  assert.deepEqual(seenFromAbove('b', 'chinor', 1), { way: 'm', at: 1 })
  assert.equal(seenFromAbove('branch', 'chinor', 0.5).way, 'c')
  assert.equal(seenFromAbove('pick', 'dorixona', 0).way, 'o')
  assert.equal(seenFromAbove('end', 'choyxona', 0).at, 1)
})

void test('answers count only when he asks', () => {
  assert.equal(point('cross', 'dorixona', 'dorixona', 'kok'), 'yes')
  assert.equal(point('cross', 'chinor', 'dorixona', 'kok'), 'no')
  assert.equal(point('pick', 'kok', 'dorixona', 'kok'), 'yes')
  assert.equal(point('pick', 'anor', 'dorixona', 'kok'), 'no')
  assert.equal(point('b', 'kok', 'dorixona', 'kok'), 'ignored')
})

void test('stops go in order', () => {
  const stops = (['ready', 'a', 'cross', 'branch', 'z', 'pick', 'enter', 'end'] as Phase[]).map(
    stopOf,
  )
  assert.deepEqual(
    stops,
    [...stops].sort((a, b) => a - b),
  )
})
