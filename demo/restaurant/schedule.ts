/** What is on the fire at which hour. Hours are decimal: 13.5 is half past one. */
export type PeriodId = 'morning' | 'osh' | 'tea' | 'fire'

export type Food =
  | 'cream'
  | 'soup'
  | 'egg'
  | 'osh'
  | 'salad'
  | 'halva'
  | 'melon'
  | 'nuts'
  | 'skewer'
  | 'lamb'
  | 'liver'

export interface Dish {
  name: string
  detail: string
  /** So‘m. */
  price: number
  food: Food
}

export interface Period {
  id: PeriodId
  from: number
  to: number
  tab: string
  headline: string
  detail: string
  dishes: Dish[]
}

export const periods: Period[] = [
  {
    id: 'morning',
    from: 7,
    to: 11,
    tab: 'Nonushta',
    headline: 'Non hozir tandirdan chiqdi',
    detail: 'Ko‘k choy, qaymoq va issiq non. Ertalabki sho‘rva soat to‘qqizgacha tugaydi.',
    dishes: [
      { name: 'Qaymoq va asal', detail: 'Issiq non bilan', price: 32_000, food: 'cream' },
      {
        name: 'Nahorgi sho‘rva',
        detail: 'Qo‘y go‘shti, no‘xat, sabzi',
        price: 45_000,
        food: 'soup',
      },
      { name: 'Quymoq', detail: 'Uch tuxum, pomidor, ko‘kat', price: 28_000, food: 'egg' },
    ],
  },
  {
    id: 'osh',
    from: 11,
    to: 15,
    tab: 'Osh',
    headline: 'Osh damdan olindi',
    detail: 'Kuniga bitta qozon damlaymiz. Odatda soat ikkilarda tugaydi.',
    dishes: [
      {
        name: 'Choyxona osh',
        detail: 'Lazer guruch, sariq sabzi, qazi',
        price: 48_000,
        food: 'osh',
      },
      { name: 'Achchiq-chuchuk', detail: 'Pomidor, piyoz, qalampir', price: 14_000, food: 'salad' },
      { name: 'Tandir non va suzma', detail: 'Rayhon bilan', price: 16_000, food: 'cream' },
    ],
  },
  {
    id: 'tea',
    from: 15,
    to: 18,
    tab: 'Choy',
    headline: 'Shoshilmaydigan payt',
    detail: 'Bir choynak choy olib, xohlagancha o‘tiring. Ikkinchi choynak bizdan.',
    dishes: [
      { name: 'Samarqand holvasi', detail: 'Kunjut va yong‘oq', price: 26_000, food: 'halva' },
      { name: 'Quruq meva va yong‘oq', detail: 'O‘rik, mayiz, bodom', price: 38_000, food: 'nuts' },
      { name: 'Qovun', detail: 'Mavsumda, sovuq holda', price: 22_000, food: 'melon' },
    ],
  },
  {
    id: 'fire',
    from: 18,
    to: 23,
    tab: 'Olov',
    headline: 'Cho‘g‘ tayyor, sixlar tizildi',
    detail: 'Shashlik buyurtmadan keyin pishadi, o‘n besh daqiqa kutasiz.',
    dishes: [
      { name: 'Qo‘y shashlik', detail: 'Bir six, piyoz va sirka', price: 24_000, food: 'skewer' },
      { name: 'Tandir go‘sht', detail: 'Archa shoxida, 300 gramm', price: 98_000, food: 'lamb' },
      { name: 'Jigar', detail: 'Dumba bilan, bir six', price: 20_000, food: 'liver' },
    ],
  },
]

export const OPENS = 7
export const CLOSES = 23

export const servingAt = (hour: number): Period | null =>
  periods.find(({ from, to }) => hour >= from && hour < to) ?? null

export const minutesUntilOpen = (hour: number): number => {
  if (servingAt(hour)) return 0
  return Math.round((hour < OPENS ? OPENS - hour : OPENS + 24 - hour) * 60)
}

/** Whole hours a table can be taken for; the last sitting leaves two hours to eat. */
export const bookingHours = (isToday: boolean, now: number): string[] => {
  const hours: string[] = []
  for (let hour = 8; hour <= CLOSES - 2; hour += 1) {
    if (isToday && hour <= now + 0.5) continue
    hours.push(`${String(hour).padStart(2, '0')}:00`)
  }
  return hours
}

/* ---------- The page is a glass of tea that gets stronger through the day ---------- */

const strengths: [hour: number, colour: [number, number, number]][] = [
  [7, [226, 226, 158]],
  [11, [222, 203, 98]],
  [15, [224, 168, 62]],
  [17.4, [214, 140, 46]],
  [18, [142, 54, 24]],
  [21, [88, 24, 18]],
  [23, [44, 14, 16]],
]

export const brew = (hour: number): string => {
  const at = Math.min(CLOSES, Math.max(OPENS, hour))
  const index = Math.max(
    1,
    strengths.findIndex(([start]) => start >= at),
  )
  const [toHour, to] = strengths[index] ?? [CLOSES, [44, 14, 16]]
  const [fromHour, from] = strengths[index - 1] ?? [OPENS, [226, 226, 158]]
  // Dusk is a step, not a fade: halfway colours would suit neither light nor dark text.
  const t =
    toHour - fromHour < 1
      ? Math.round((at - fromHour) / (toHour - fromHour))
      : (at - fromHour) / (toHour - fromHour)
  return `#${from
    .map((value, i) => Math.round(value + ((to[i] ?? value) - value) * t))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}

export const isDark = (hour: number): boolean => hour >= 17.7

export const inkFor = (hour: number): string => (isDark(hour) ? '#fdf3d8' : '#26200f')

export const formatHour = (hour: number): string => {
  const minutes = Math.round(hour * 60)
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export const formatSum = (value: number): string =>
  `${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`

/* ---------- Tables ---------- */

export interface Table {
  id: string
  zone: 'So‘ri' | 'Zal' | 'Deraza yoni'
  seats: number
  x: number
  y: number
}

export const tables: Table[] = [
  { id: 'S1', zone: 'So‘ri', seats: 8, x: 105, y: 110 },
  { id: 'S2', zone: 'So‘ri', seats: 8, x: 105, y: 290 },
  { id: 'S3', zone: 'So‘ri', seats: 10, x: 315, y: 110 },
  { id: 'Z1', zone: 'Zal', seats: 4, x: 540, y: 100 },
  { id: 'Z2', zone: 'Zal', seats: 4, x: 540, y: 210 },
  { id: 'Z3', zone: 'Zal', seats: 6, x: 540, y: 325 },
  { id: 'D1', zone: 'Deraza yoni', seats: 2, x: 690, y: 90 },
  { id: 'D2', zone: 'Deraza yoni', seats: 2, x: 690, y: 170 },
  { id: 'D3', zone: 'Deraza yoni', seats: 2, x: 690, y: 250 },
  { id: 'D4', zone: 'Deraza yoni', seats: 2, x: 690, y: 330 },
]

/** The teahouse is invented, so busy tables follow from the day and hour alone. */
export const isTaken = (table: Table, day: number, hour: string): boolean =>
  (tables.indexOf(table) * 5 + day * 3 + Number(hour.slice(0, 2))) % 4 === 0
