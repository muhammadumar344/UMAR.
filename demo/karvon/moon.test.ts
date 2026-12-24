import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CAMP,
  clock,
  heightOf,
  moonAt,
  moonPath,
  nightOf,
  phaseAt,
  phaseName,
  sunAt,
} from './moon.ts'

const utc = (text: string): number => Date.parse(`${text}Z`)
const near = (value: number, wanted: number, error: number): void =>
  assert.ok(Math.abs(value - wanted) <= error, `${value} is not within ${error} of ${wanted}`)
const fromNew = (angle: number): number => Math.min(angle, 360 - angle)

void test('the Moon stands before the Sun during the solar eclipses of 2027', () => {
  for (const time of [utc('2027-02-06T15:56:00'), utc('2027-08-02T10:05:00')]) {
    const phase = phaseAt(time)
    near(fromNew(phase.angle), 0, 0.6)
    near(phase.light, 0, 0.001)
    near(moonAt(time).latitude, 0, 1)
    assert.equal(phaseName(phase), 'yangi oy')
  }
})

void test('the Moon is full during the lunar eclipses of 2027', () => {
  for (const time of [utc('2027-02-20T23:23:00'), utc('2027-08-17T07:28:00')]) {
    const phase = phaseAt(time)
    near(phase.angle, 180, 0.6)
    near(phase.light, 1, 0.001)
    assert.equal(phaseName(phase), 'to‘lin oy')
  }
})

void test('day and night are equally long at the equinox', () => {
  const night = nightOf('2027-03-20')
  const hours = (night.sunrise - night.sunset) / 3_600_000
  near(hours, 11.85, 0.1)
})

void test('at noon in June the Sun is as high as the latitude allows', () => {
  const heights = Array.from({ length: 1440 }, (_, minute) => {
    const time = utc('2027-06-21T00:00:00') + minute * 60_000
    return heightOf(sunAt(time), time)
  })
  near(Math.max(...heights), 90 - CAMP.latitude + 23.44, 0.1)
})

void test('a full moon leaves no dark hours and a new moon leaves all of them', () => {
  const full = nightOf('2027-04-20')
  const none = nightOf('2027-04-06')
  assert.ok(full.light > 0.97)
  assert.ok(full.dark < 60)
  assert.ok(none.light < 0.03)
  assert.ok(none.dark > 7 * 60)
})

void test('a young moon sets in the evening, an old one rises before the morning', () => {
  const young = nightOf('2027-04-11')
  assert.ok(young.angle < 90)
  assert.ok(young.moonset)
  assert.equal(young.moonrise, null)
  const old = nightOf('2027-05-02')
  assert.ok(old.angle > 270)
  assert.ok(old.moonrise)
  assert.ok(old.moonrise > old.sunset)
})

void test('the clock shows the time of Uzbekistan', () => {
  assert.equal(clock(utc('2027-04-10T16:05:00')), '21:05')
  assert.equal(clock(utc('2027-04-10T20:30:00')), '01:30')
})

void test('the lit side of a growing moon is on the right', () => {
  assert.equal(
    moonPath({ angle: 60, light: 0.25 }, 10),
    'M0 -10A10 10 0 0 1 0 10A5.00 10 0 0 0 0 -10Z',
  )
  assert.equal(
    moonPath({ angle: 300, light: 0.25 }, 10),
    'M0 -10A10 10 0 0 0 0 10A5.00 10 0 0 1 0 -10Z',
  )
  assert.equal(
    moonPath({ angle: 120, light: 0.75 }, 10),
    'M0 -10A10 10 0 0 1 0 10A5.00 10 0 0 1 0 -10Z',
  )
})
