/** Shares of a day's sales for each open hour, 8:00 to 21:00. */
const MORNING = [10, 9, 6, 4, 4, 4, 4, 4, 5, 7, 9, 8, 6, 4]
const DAY = [2, 3, 4, 5, 6, 7, 8, 8, 8, 8, 8, 7, 6, 4]
const EVENING = [2, 2, 3, 4, 4, 4, 4, 5, 7, 9, 11, 11, 8, 5]
const SCHOOL = [2, 2, 3, 5, 9, 11, 9, 7, 6, 6, 6, 5, 4, 3]

export type Place = 'nonvoy' | 'sut' | 'sabzavot' | 'quruq' | 'ichimlik' | 'kimyo'

export interface Product {
  id: string
  name: string
  /** What one piece on the shelf stands for. */
  unit: 'ta' | 'kg'
  price: number
  cost: number
  /** Money lost on every piece that is still there after the day. */
  loss: number
  /** Whatever is left at closing time is thrown away. */
  fresh: boolean
  /** The market sells it in packs of this size. */
  pack: number
  place: Place
  /** Pieces in stock at 8:00 on the sample day. */
  start: number
  /** The sample shop's own habits. The forecast never reads these three. */
  perDay: number
  hours: readonly number[]
  week: readonly number[]
}

const EVEN = [1, 1, 1, 1, 1, 1, 1]
// Monday first. Thursday and Sunday are the days people cook osh.
const OSH = [0.9, 0.9, 0.95, 1.6, 0.85, 1.05, 1.5]
const WEEKEND = [0.95, 0.95, 0.95, 1, 1.05, 1.3, 1.3]

const keep = (cost: number): number => Math.round(cost * 0.012)

export const PRODUCTS: readonly Product[] = [
  {
    id: 'non',
    name: 'Non',
    unit: 'ta',
    price: 4500,
    cost: 3200,
    loss: 1300,
    fresh: true,
    pack: 5,
    place: 'nonvoy',
    start: 37,
    perDay: 44,
    hours: MORNING,
    week: [1, 1, 1, 1, 0.95, 1.1, 1.15],
  },
  {
    id: 'sut',
    name: 'Sut',
    unit: 'ta',
    price: 14000,
    cost: 12200,
    loss: keep(12200),
    fresh: false,
    pack: 6,
    place: 'sut',
    start: 13,
    perDay: 15,
    hours: MORNING,
    week: [1.1, 1, 1, 1, 1, 1.05, 1.1],
  },
  {
    id: 'tarxun',
    name: 'Tarxun',
    unit: 'ta',
    price: 9000,
    cost: 7300,
    loss: keep(7300),
    fresh: false,
    pack: 6,
    place: 'ichimlik',
    start: 17,
    perDay: 14,
    hours: DAY,
    week: WEEKEND,
  },
  {
    id: 'guruch',
    name: 'Guruch',
    unit: 'kg',
    price: 24000,
    cost: 21000,
    loss: keep(21000),
    fresh: false,
    pack: 5,
    place: 'quruq',
    start: 11,
    perDay: 8,
    hours: EVENING,
    week: OSH,
  },
  {
    id: 'tuxum',
    name: 'Tuxum',
    unit: 'ta',
    price: 1700,
    cost: 1450,
    loss: keep(1450),
    fresh: false,
    pack: 10,
    place: 'sut',
    start: 66,
    perDay: 48,
    hours: MORNING,
    week: [1, 1, 1, 0.95, 1, 1.25, 1.2],
  },
  {
    id: 'shokolad',
    name: 'Shokolad',
    unit: 'ta',
    price: 13000,
    cost: 10600,
    loss: keep(10600),
    fresh: false,
    pack: 5,
    place: 'quruq',
    start: 9,
    perDay: 10,
    hours: SCHOOL,
    week: WEEKEND,
  },
  {
    id: 'pomidor',
    name: 'Pomidor',
    unit: 'kg',
    price: 16000,
    cost: 12500,
    loss: 1800,
    fresh: false,
    pack: 2,
    place: 'sabzavot',
    start: 12,
    perDay: 9,
    hours: EVENING,
    week: [0.95, 0.95, 0.95, 1.25, 0.95, 1.1, 1.25],
  },
  {
    id: 'qatiq',
    name: 'Qatiq',
    unit: 'ta',
    price: 8000,
    cost: 6700,
    loss: 260,
    fresh: false,
    pack: 6,
    place: 'sut',
    start: 16,
    perDay: 10,
    hours: EVENING,
    week: [0.95, 0.95, 1, 1.3, 0.95, 1.05, 1.25],
  },
  {
    id: 'yog',
    name: 'Yog‘',
    unit: 'ta',
    price: 21000,
    cost: 19000,
    loss: keep(19000),
    fresh: false,
    pack: 3,
    place: 'quruq',
    start: 12,
    perDay: 6,
    hours: EVENING,
    week: OSH,
  },
  {
    id: 'shakar',
    name: 'Shakar',
    unit: 'kg',
    price: 13500,
    cost: 12100,
    loss: keep(12100),
    fresh: false,
    pack: 5,
    place: 'quruq',
    start: 21,
    perDay: 7,
    hours: DAY,
    week: EVEN,
  },
  {
    id: 'choy',
    name: 'Choy',
    unit: 'ta',
    price: 12000,
    cost: 9800,
    loss: keep(9800),
    fresh: false,
    pack: 5,
    place: 'quruq',
    start: 10,
    perDay: 4,
    hours: DAY,
    week: EVEN,
  },
  {
    id: 'sovun',
    name: 'Sovun',
    unit: 'ta',
    price: 16000,
    cost: 13200,
    loss: keep(13200),
    fresh: false,
    pack: 3,
    place: 'kimyo',
    start: 7,
    perDay: 2.4,
    hours: DAY,
    week: [1, 1, 1, 1, 1, 1.3, 1.2],
  },
]

export const PLACES: Record<Place, string> = {
  nonvoy: 'Nonvoyda',
  sut: 'Sut va tuxum qatorida',
  sabzavot: 'Sabzavot qatorida',
  quruq: 'Quruq mahsulotlar ulgurjisida',
  ichimlik: 'Ichimliklar omborida',
  kimyo: 'Uy kimyosi do‘konida',
}
