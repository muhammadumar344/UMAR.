import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  after,
  bagFor,
  describeNight,
  GROUP,
  money,
  priceFor,
  spanName,
  TOURS,
  yurtNight,
  yurtPhase,
} from './tours.ts'

void test('every trip starts on a Saturday and fits into the caravan', () => {
  for (const { id, left } of TOURS) {
    assert.equal(new Date(id).getUTCDay(), 6, id)
    assert.ok(left >= 0 && left <= GROUP)
  }
  assert.equal(new Set(TOURS.map(({ id }) => id)).size, TOURS.length)
})

void test('dates are written the way people say them', () => {
  assert.equal(spanName('2027-04-10'), '10–14-aprel')
  assert.equal(spanName('2027-05-29'), '29-may – 2-iyun')
  assert.equal(after('2027-12-31', 1), '2028-01-01')
})

void test('the icon of a trip shows the same Moon as its night', () => {
  for (const { id } of TOURS) {
    const night = yurtNight(id)
    const phase = yurtPhase(id)
    assert.ok(Math.abs(night.light - phase.light) < 1e-9, id)
    assert.ok(Math.abs(night.angle - phase.angle) < 1e-9, id)
  }
})

void test('the trips offer both dark and moonlit nights', () => {
  const nights = TOURS.map(({ id }) => yurtNight(id))
  assert.ok(nights.some(({ light }) => light < 0.1))
  assert.ok(nights.some(({ light }) => light > 0.9))
})

void test('every night can be described', () => {
  for (const { id } of TOURS) {
    const text = describeNight(yurtNight(id))
    assert.match(text, /\.$/, text)
    assert.doesNotMatch(text, /undefined|NaN|null| {2}|\b0 soat/, text)
  }
})

void test('groups of four pay less, a single traveller pays for the room alone', () => {
  assert.deepEqual(priceFor(1), { each: 6_900_000, total: 6_900_000 })
  assert.deepEqual(priceFor(2), { each: 6_400_000, total: 12_800_000 })
  assert.deepEqual(priceFor(4), { each: 5_900_000, total: 23_600_000 })
})

void test('sums are split into thousands', () => {
  assert.equal(money(12_800_000), '12\u00a0800\u00a0000\u00a0so‘m')
  assert.equal(money(500), '500\u00a0so‘m')
})

void test('the bag follows the weather and the Moon', () => {
  const october = bagFor('2027-10-02', yurtNight('2027-10-02'))
  assert.ok(october.some((line) => line.startsWith('Issiq kurtka')))
  const may = bagFor('2027-05-15', yurtNight('2027-05-15'))
  assert.ok(may.some((line) => line.startsWith('Keng shlyapa')))
  assert.ok(may.some((line) => line.startsWith('Shtativ')))
})
