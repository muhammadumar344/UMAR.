import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bookingHours, brew, inkFor, minutesUntilOpen, periods, servingAt } from './schedule.ts'

void test('serves what the hour calls for', () => {
  assert.equal(servingAt(8)?.id, 'morning')
  assert.equal(servingAt(12.5)?.id, 'osh')
  assert.equal(servingAt(16)?.id, 'tea')
  assert.equal(servingAt(20)?.id, 'fire')
})

void test('a period starts on its hour and ends before the next', () => {
  assert.equal(servingAt(7)?.id, 'morning')
  assert.equal(servingAt(10.99)?.id, 'morning')
  assert.equal(servingAt(11)?.id, 'osh')
})

void test('is closed at night and knows how long until opening', () => {
  assert.equal(servingAt(23), null)
  assert.equal(servingAt(2), null)
  assert.equal(minutesUntilOpen(2), 300)
  assert.equal(minutesUntilOpen(23.5), 450)
  assert.equal(minutesUntilOpen(12), 0)
})

void test('periods cover the open day without gaps', () => {
  periods.slice(1).forEach((period, i) => assert.equal(period.from, periods[i]?.to))
})

void test('tables are offered only for hours still ahead', () => {
  assert.deepEqual(bookingHours(true, 19.2), ['20:00', '21:00'])
  assert.deepEqual(bookingHours(true, 22), [])
  assert.equal(bookingHours(false, 22)[0], '08:00')
})

void test('text stays readable at every hour of the day', () => {
  const channel = (value: number): number =>
    value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
  const luminance = (hex: string): number => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) =>
      channel(parseInt(hex.slice(i, i + 2), 16) / 255),
    )
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }

  for (let hour = 7; hour <= 23; hour += 0.25) {
    const [a, b] = [luminance(brew(hour)), luminance(inkFor(hour))].sort((x, y) => y - x)
    const contrast = ((a ?? 0) + 0.05) / ((b ?? 0) + 0.05)
    assert.ok(contrast >= 4.5, `${hour}: ${contrast.toFixed(2)}`)
  }
})
