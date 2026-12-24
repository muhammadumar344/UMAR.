import { HOURS, LAST, OPEN, weekday } from './clock.ts'
import type { Product } from './products.ts'
import { moments, seeded, wobble } from './random.ts'

export const PAST_DAYS = 56

/** One product's sales in one past day, hour by hour. */
export interface DaySales {
  /** Days from the sample day: −56 … −1. */
  day: number
  byHour: number[]
}

/** The sample shop: what was sold before, and who will come today and tomorrow. */
export interface Shop {
  history: Map<string, DaySales[]>
  /** Moments when somebody wants the product, today and tomorrow. */
  wants: Map<string, number[]>
}

const total = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0)

const rate = (p: Product, day: number, hour: number): number =>
  p.perDay *
  (p.week[weekday(day)] ?? 1) *
  ((p.hours[hour] ?? 0) / total(p.hours)) *
  (1 + 0.0015 * day)

export const createShop = (products: readonly Product[], seed: number): Shop => {
  const history = new Map<string, DaySales[]>(products.map((p) => [p.id, []]))
  const wants = new Map<string, number[]>(products.map((p) => [p.id, []]))

  for (let day = -PAST_DAYS; day <= 1; day++) {
    const dayRandom = seeded(seed * 1009 + day * 7919)
    // A busy day is busy for every product; today is a little busier than usual.
    const busy = day === 0 ? 1.1 : wobble(dayRandom, 0.09)

    for (const [i, p] of products.entries()) {
      const random = seeded(seed * 1013 + day * 7907 + i * 104729)
      const own = busy * wobble(random, 0.08)
      const byHour = Array.from({ length: HOURS }, (_, hour) =>
        moments(random, rate(p, day, hour) * own),
      )

      if (day < 0) history.get(p.id)?.push({ day, byHour: byHour.map((m) => m.length) })
      else
        wants
          .get(p.id)
          ?.push(...byHour.flatMap((m, hour) => m.map((at) => day * 24 + OPEN + hour + at)))
    }
  }

  for (const list of wants.values()) list.sort((a, b) => a - b)

  return { history, wants }
}

/** How many customers wanted it from `from` up to and including `to`. */
export const countBetween = (list: readonly number[], from: number, to: number): number =>
  list.filter((t) => t >= from && t <= Math.min(to, LAST)).length
