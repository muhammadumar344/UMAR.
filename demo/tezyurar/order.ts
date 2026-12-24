/** What the customer says and what the courier hears. No screens, no Vue: only the order itself. */

export type GateId = 'kok' | 'yashil' | 'anor' | 'tilla'
export type PlaceId = 'chinor' | 'choyxona' | 'dorixona'
export type DishId = 'osh' | 'shashlik' | 'somsa' | 'choy'

export interface Gate {
  id: GateId
  name: string
  /** How the colour sounds in a sentence: "tilla rang darvoza". */
  said: string
}

export interface Place {
  id: PlaceId
  name: string
  from: string
  way: string
}

export interface Dish {
  id: DishId
  name: string
  note: string
  price: number
}

export type Cart = Readonly<Record<DishId, number>>

export const gates: readonly Gate[] = [
  { id: 'kok', name: 'Ko‘k', said: 'ko‘k' },
  { id: 'yashil', name: 'Yashil', said: 'yashil' },
  { id: 'anor', name: 'Anor', said: 'anor rang' },
  { id: 'tilla', name: 'Tilla', said: 'tilla rang' },
]

export const places: readonly Place[] = [
  { id: 'chinor', name: 'Chinor', from: 'Chinordan', way: 'chapga' },
  { id: 'choyxona', name: 'Choyxona', from: 'Choyxonadan', way: 'to‘g‘riga' },
  { id: 'dorixona', name: 'Dorixona', from: 'Dorixonadan', way: 'o‘ngga' },
]

export const dishes: readonly Dish[] = [
  { id: 'osh', name: 'Osh', note: 'Devzira guruch, qo‘y go‘shti, bedana tuxumi', price: 42000 },
  { id: 'shashlik', name: 'Shashlik', note: 'Qo‘y go‘shti, o‘rik cho‘g‘ida', price: 18000 },
  { id: 'somsa', name: 'Somsa', note: 'Tandirda pishgan, ustida sedana', price: 8000 },
  { id: 'choy', name: 'Ko‘k choy', note: 'Choynakda, novvot bilan', price: 9000 },
]

export const DELIVERY = 12000
export const MOST = 9

const find = <T extends { id: string }>(list: readonly T[], id: T['id']): T => {
  const item = list.find((x) => x.id === id)
  if (!item) throw new Error(`No such item: ${id}`)

  return item
}

export const gateOf = (id: GateId): Gate => find(gates, id)
export const placeOf = (id: PlaceId): Place => find(places, id)
export const dishOf = (id: DishId): Dish => find(dishes, id)

export interface Word {
  /** Stays the same when the word itself changes, so it can be animated in place. */
  key: 'from' | 'way' | 'colour' | 'gate'
  text: string
}

/** The address: "Dorixonadan o‘ngga, ko‘k darvoza". Without a landmark only the gate is known. */
export const address = (gate: GateId, place: PlaceId | null): Word[] => {
  const p = place && placeOf(place)
  const words: Word[] = p
    ? [
        { key: 'from', text: p.from },
        { key: 'way', text: `${p.way},` },
      ]
    : []

  return [...words, { key: 'colour', text: gateOf(gate).said }, { key: 'gate', text: 'darvoza' }]
}

export const said = (gate: GateId, place: PlaceId | null): string => {
  const text = address(gate, place)
    .map((w) => w.text)
    .join(' ')

  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const emptyCart: Cart = { osh: 0, shashlik: 0, somsa: 0, choy: 0 }

export const change = (cart: Cart, id: DishId, by: number): Cart => ({
  ...cart,
  [id]: Math.max(0, Math.min(MOST, cart[id] + by)),
})

export const count = (cart: Cart): number => dishes.reduce((n, d) => n + cart[d.id], 0)

export const food = (cart: Cart): number => dishes.reduce((n, d) => n + cart[d.id] * d.price, 0)

/** Delivery is paid only when there is something to deliver. */
export const total = (cart: Cart): number => (count(cart) ? food(cart) + DELIVERY : 0)

/** "osh, 2 ta somsa va ko‘k choy" */
export const listed = (cart: Cart): string => {
  const parts = dishes
    .filter((d) => cart[d.id] > 0)
    .map((d) => (cart[d.id] > 1 ? `${cart[d.id]} ta ` : '') + d.name.toLowerCase())
  const last = parts.pop()
  if (!last) return ''

  return parts.length ? `${parts.join(', ')} va ${last}` : last
}

/** 139000 → "139 000" with spaces that do not break the line. */
export const sum = (n: number): string => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
