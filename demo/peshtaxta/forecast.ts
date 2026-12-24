import { HOURS, OPEN, weekday } from './clock.ts'
import type { DaySales } from './shop.ts'

/** What the past eight weeks say about one product. */
export interface Habit {
  /** Pieces on an average day, recent days counting more. */
  level: number
  /** Monday first: 1.6 means 60% more than an average day. */
  week: number[]
  /** Share of the day's sales in each open hour; adds up to 1. */
  share: number[]
  /** How far a day strays from the forecast, beyond plain chance. */
  spread: number
}

/** Days after which a past day counts half as much. */
const HALF_LIFE = 21
/** Averages of a few days are pulled towards the usual day by this many days. */
const PULL = 3

const total = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0)
const sold = (d: DaySales): number => total(d.byHour)

export const learn = (days: readonly DaySales[]): Habit => {
  const usual = total(days.map(sold)) / Math.max(1, days.length) || 0.1

  const week = Array.from({ length: 7 }, (_, w) => {
    const same = days.filter((d) => weekday(d.day) === w)

    return (total(same.map(sold)) + PULL * usual) / ((same.length + PULL) * usual)
  })

  const last = Math.max(...days.map((d) => d.day))
  const weight = (d: DaySales): number => 0.5 ** ((last - d.day) / HALF_LIFE)
  const factor = (d: DaySales): number => week[weekday(d.day)] ?? 1
  const level =
    total(days.map((d) => (weight(d) * sold(d)) / factor(d))) / total(days.map(weight)) || 0.1

  const hours = Array.from({ length: HOURS }, (_, h) => total(days.map((d) => d.byHour[h] ?? 0)))
  const all = total(hours) + HOURS
  const share = hours.map((n) => (n + 1) / all)

  const misses = days.map((d) => {
    const expected = level * factor(d)

    return { extra: (sold(d) - expected) ** 2 - expected, square: expected ** 2 }
  })
  const spread = Math.sqrt(
    Math.max(0.0025, total(misses.map((m) => m.extra)) / total(misses.map((m) => m.square))),
  )

  return { level, week, share, spread }
}

/** Pieces expected on a day, counted from the sample day. */
export const expectedOn = (habit: Habit, day: number): number =>
  habit.level * (habit.week[weekday(day)] ?? 1)

/** Pieces an hour, for each open hour of that day. */
export const ratesOn = (habit: Habit, day: number): number[] =>
  habit.share.map((s) => s * expectedOn(habit, day))

/** Pieces expected between two moments of the same day. */
export const expectedBetween = (rates: readonly number[], from: number, to: number): number =>
  total(
    rates.map((rate, i) => {
      const start = OPEN + i

      return rate * Math.max(0, Math.min(to, start + 1) - Math.max(from, start))
    }),
  )

/**
 * How today compares with a usual day: 1.1 is 10% busier. One product alone says little in the
 * morning, so it leans on `guess` until about ten pieces are sold.
 */
export const pace = (actual: number, expected: number, guess = 1, trust = 10): number =>
  (actual + trust * guess) / (expected + trust)

/** Chances that 0, 1, 2 … pieces are wanted when `mean` are expected. */
export const chances = (mean: number, spread: number): number[] => {
  if (mean <= 0) return [1]

  const r = 1 / spread ** 2
  const list: number[] = []
  let p = (r / (r + mean)) ** r

  for (let k = 0; k < 2000; k++) {
    list.push(p)
    p *= ((k + r) / (k + 1)) * (mean / (mean + r))
    if (k > mean && p < 1e-9) break
  }

  return list
}

/** Chance that at least n pieces are wanted, for every n up to the end of the list. */
export const atLeast = (list: readonly number[]): number[] => {
  const tail: number[] = []
  let left = 1

  for (const p of list) {
    tail.push(Math.max(0, left))
    left -= p
  }

  return tail
}

/** Smallest count that covers this share of days. */
export const quantile = (list: readonly number[], share: number): number => {
  let sum = 0

  for (const [k, p] of list.entries()) {
    sum += p
    if (sum >= share) return k
  }

  return list.length
}

export interface Trial {
  /** Average miss in pieces a day when the forecast is used. */
  forecast: number
  /** The same when yesterday's sales are simply repeated. */
  yesterday: number
}

/** Goes back `days` days, forecasts each one from what was known before it, and counts the misses. */
export const trial = (history: readonly DaySales[], days = 28): Trial => {
  const misses = history.slice(-days).map((d) => {
    const known = history.filter((h) => h.day < d.day)
    const before = known.at(-1)
    const actual = sold(d)

    return {
      forecast: Math.abs(actual - expectedOn(learn(known), d.day)),
      yesterday: Math.abs(actual - (before ? sold(before) : 0)),
    }
  })

  return {
    forecast: total(misses.map((m) => m.forecast)) / misses.length,
    yesterday: total(misses.map((m) => m.yesterday)) / misses.length,
  }
}
