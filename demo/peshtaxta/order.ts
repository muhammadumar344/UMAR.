import { atLeast } from './forecast.ts'
import type { Product } from './products.ts'

export type Order = Record<string, number>

/** What decides how much of a product is worth bringing. */
export interface Need {
  product: Product
  /** Pieces that will still be on the shelf when the shop opens. */
  left: number
  /** Chances of 0, 1, 2 … pieces being wanted before the next trip. */
  chances: readonly number[]
}

/** One more pack of one product, with the profit it is expected to add. */
export interface Step {
  id: string
  pieces: number
  cost: number
  gain: number
  /** Money and profit of the whole plan up to and including this step. */
  costSoFar: number
  gainSoFar: number
}

/** Profit expected from bringing `pieces`: a sold piece earns, a piece left over costs. */
export const gainOf = ({ product, left, chances }: Need, pieces: number, from = 0): number => {
  const wanted = atLeast(chances)
  const earn = product.price - product.cost
  let gain = 0

  for (let n = from + 1; n <= pieces; n++) {
    const p = wanted[left + n] ?? 0
    gain += p * earn - (1 - p) * product.loss
  }

  return gain
}

/** All packs worth bringing, the best use of money first. */
export const planSteps = (needs: readonly Need[]): Step[] => {
  const packs = needs.flatMap((need) => {
    const { id, pack, cost } = need.product
    const list: Omit<Step, 'costSoFar' | 'gainSoFar'>[] = []

    for (let n = 0; n < 400; n += pack) {
      const gain = gainOf(need, n + pack, n)
      if (gain <= 0) break
      list.push({ id, pieces: pack, cost: pack * cost, gain })
    }

    return list
  })

  packs.sort((a, b) => b.gain / b.cost - a.gain / a.cost || a.id.localeCompare(b.id))

  let costSoFar = 0
  let gainSoFar = 0

  return packs.map((p) => {
    costSoFar += p.cost
    gainSoFar += p.gain

    return { ...p, costSoFar, gainSoFar }
  })
}

/** The best order for this much money. More money only ever adds packs, it never swaps them. */
export const orderFor = (steps: readonly Step[], money: number): Order => {
  const order: Order = {}

  for (const step of steps) {
    if (step.costSoFar > money) break
    order[step.id] = (order[step.id] ?? 0) + step.pieces
  }

  return order
}

export const costOf = (products: readonly Product[], order: Order): number =>
  products.reduce((s, p) => s + p.cost * (order[p.id] ?? 0), 0)
