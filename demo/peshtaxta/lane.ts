import { CLOSE, dayOf, FIRST, LAST, MARKET, OPEN } from './clock.ts'
import { expectedBetween } from './forecast.ts'
import type { Product } from './products.ts'

/**
 * One customer on the timeline.
 * sold and missed have happened; stock, coming and lack are expected.
 */
export type Kind = 'sold' | 'missed' | 'stock' | 'coming' | 'lack'

export interface Mark {
  t: number
  kind: Kind
  /** Which customer of the product it is, so that a piece keeps its look while it moves. */
  n: number
}

export interface Lane {
  marks: Mark[]
  /** Pieces on the shelf now. */
  left: number
  /** When the shelf is expected to be empty, if somebody will still want one before closing. */
  emptyAt: number | null
  /** Customers of that day who will find it empty. */
  lack: number
  /** The day of those customers: 0 is the sample day, 1 is tomorrow. */
  lackOn: 0 | 1
  /** Pieces still there when the shop opens tomorrow. */
  tomorrow: number
}

interface Input {
  product: Product
  /** Moments when somebody wants the product, today and tomorrow. */
  wants: readonly number[]
  /** Expected pieces an hour for the two days, hour by hour. */
  rates: readonly [readonly number[], readonly number[]]
  now: number
  /** Pieces brought from the market tomorrow morning. */
  brought: number
}

/** Moment after `from` by which `amount` more pieces are expected to be wanted. */
export const whenWanted = (
  rates: readonly [readonly number[], readonly number[]],
  from: number,
  amount: number,
): number => {
  let left = amount

  for (let day = dayOf(from); day <= 1; day++) {
    for (const [i, rate] of (rates[day] ?? []).entries()) {
      const end = day * 24 + OPEN + i + 1
      const start = Math.max(from, end - 1)
      if (end <= from) continue

      const here = rate * (end - start)
      if (here >= left && rate > 0) return start + left / rate
      left -= here
    }
  }

  return Infinity
}

type Rates = Input['rates']

const wantedBetween = (rates: Rates, from: number, to: number): number =>
  expectedBetween(rates[0], from, to) + expectedBetween(rates[1], from - 24, to - 24)

/** How many customers have come, and how far along the next one is (0…1). */
export const seen = (
  wants: readonly number[],
  rates: Rates,
  now: number,
): { count: number; done: number } => {
  const next = wants.findIndex((t) => t > now)
  const count = next < 0 ? wants.length : next
  if (next < 0) return { count, done: 0 }

  const before = Math.max(FIRST, wants[count - 1] ?? FIRST)
  const way = wantedBetween(rates, before, wants[next] ?? LAST)

  return { count, done: way > 0 ? Math.min(1, wantedBetween(rates, before, now) / way) : 0 }
}

/** Everything the shelf shows for one product at one moment. */
export const readLane = ({ product, wants, rates, now, brought }: Input): Lane => {
  const marks: Mark[] = []
  let old = product.start
  let fresh = 0
  let day = 0
  let arrived = false

  /** Night: fresh goods are thrown away, and the market trip fills the shelf. */
  const turnTo = (t: number): void => {
    if (t >= CLOSE && day === 0) {
      if (product.fresh) old = 0
      day = 1
    }
    if (t >= MARKET && !arrived) {
      fresh = brought
      arrived = true
    }
  }
  const take = (): 'stock' | 'coming' | null => {
    if (old > 0) {
      old--
      return 'stock'
    }
    if (fresh > 0) {
      fresh--
      return 'coming'
    }
    return null
  }

  // The next customer is on the way: pieces glide so that one reaches the line exactly then.
  const { count, done } = seen(wants, rates, now)

  for (const [n, t] of wants.slice(0, count).entries()) {
    turnTo(t)
    marks.push({ t, kind: take() ? 'sold' : 'missed', n })
  }
  turnTo(now)

  const left = old + fresh

  let emptyAt: number | null = null
  let lack = 0
  let lackDay = -1
  let tomorrow = -1

  for (let k = 1; ; k++) {
    const t = whenWanted(rates, now, k - done)
    if (t > LAST) break
    turnTo(t)
    if (tomorrow < 0 && t >= 24 + OPEN) tomorrow = old

    const kind = take() ?? 'lack'
    if (kind === 'lack' && (lackDay < 0 || lackDay === dayOf(t))) {
      lackDay = dayOf(t)
      lack++
    }
    marks.push({ t, kind, n: count + k - 1 })
  }

  if (tomorrow < 0) tomorrow = product.fresh ? 0 : old

  if (lack > 0) {
    const lastSold = marks.filter((m) => m.kind !== 'lack' && m.t < (lackDay + 1) * 24).at(-1)
    const willArrive = brought > 0 && lackDay === 1 && now < MARKET
    const isOut = left === 0 && lackDay === dayOf(now) && !willArrive
    emptyAt = isOut ? now : Math.max(now, lastSold?.t ?? now)
  }

  return { marks, left, emptyAt, lack, lackOn: lackDay === 1 ? 1 : 0, tomorrow }
}
