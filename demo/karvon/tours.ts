import { clock, nightOf, phaseAt, UTC_OFFSET, type Night } from './moon.ts'

export const GROUP = 12
export const DAYS = 5

export interface Tour {
  /** First day, always a Saturday. */
  id: string
  /** Free places out of twelve. */
  left: number
}

/** Prices and free places are invented; the Moon over each night is real. */
export const TOURS: Tour[] = [
  { id: '2027-04-03', left: 4 },
  { id: '2027-04-10', left: 7 },
  { id: '2027-04-17', left: 0 },
  { id: '2027-04-24', left: 3 },
  { id: '2027-05-01', left: 2 },
  { id: '2027-05-08', left: 9 },
  { id: '2027-05-15', left: 11 },
  { id: '2027-09-11', left: 8 },
  { id: '2027-09-18', left: 5 },
  { id: '2027-09-25', left: 12 },
  { id: '2027-10-02', left: 6 },
  { id: '2027-10-09', left: 10 },
  { id: '2027-10-16', left: 12 },
  { id: '2027-10-23', left: 12 },
]

/** Mean day and night temperature in Bukhara, °C. */
const WARMTH: Record<number, { day: number; night: number }> = {
  4: { day: 24, night: 10 },
  5: { day: 31, night: 16 },
  9: { day: 30, night: 14 },
  10: { day: 22, night: 7 },
}

const MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
]

export const monthOf = (id: string): number => Number(id.slice(5, 7))
export const dayOf = (id: string): number => Number(id.slice(8, 10))
export const monthName = (id: string): string => MONTHS[monthOf(id) - 1] ?? ''
export const warmthOf = (id: string): { day: number; night: number } =>
  WARMTH[monthOf(id)] ?? { day: 25, night: 10 }

/** The day that comes `count` days after another one. */
export const after = (id: string, count: number): string =>
  new Date(Date.parse(id) + count * 86_400_000).toISOString().slice(0, 10)

export const dayName = (id: string): string => `${dayOf(id)}-${monthName(id)}`

/** `10–14-aprel`, or `29-may – 2-iyun` when the trip crosses into the next month. */
export const spanName = (id: string): string => {
  const end = after(id, DAYS - 1)
  return monthOf(id) === monthOf(end)
    ? `${dayOf(id)}–${dayName(end)}`
    : `${dayName(id)} – ${dayName(end)}`
}

/** The second night is spent in yurts, far from any town. */
export const yurtNight = (id: string): Night => nightOf(after(id, 1))
export const yurtPhase = (id: string): { angle: number; light: number } =>
  phaseAt(Date.parse(`${after(id, 2)}T00:00:00Z`) - UTC_OFFSET * 3_600_000)

const duration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const rest = Math.round((minutes % 60) / 5) * 5
  return [hours && `${hours} soat`, rest && rest < 60 && `${rest} daqiqa`].filter(Boolean).join(' ')
}

/** What the sky over the yurts will be like, in plain words. */
export const describeNight = (night: Night): string => {
  const part = `Oyning ${Math.round(night.light * 100)} foizi yorug‘`
  if (night.dark < 60) return `${part}, u deyarli tun bo‘yi osmonda. Qum kechasi ham ko‘rinadi.`
  const dark = `osmon ${duration(night.dark)} oysiz, qop-qorong‘i bo‘ladi`
  if (night.moonset && night.moonset > night.sunset + 30 * 60_000)
    return `${part} va soat ${clock(night.moonset)} da botadi. Keyin ${dark}.`
  if (night.moonrise)
    return `${part}, u faqat soat ${clock(night.moonrise)} da chiqadi. Ungacha ${dark}.`
  return `${part}, lekin u quyosh bilan birga botadi. Tunda ${dark}.`
}

const PRICE = { alone: 6_900_000, usual: 6_400_000, group: 5_900_000 }
export const GROUP_FROM = 4

export const priceFor = (people: number): { each: number; total: number } => {
  const each = people === 1 ? PRICE.alone : people < GROUP_FROM ? PRICE.usual : PRICE.group
  return { each, total: each * people }
}

/** `12 800 000 so‘m`, with spaces that do not break. */
export const money = (sum: number): string =>
  `${String(sum).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0so‘m`

/** Things to pack, chosen by the weather and the Moon. */
export const bagFor = (id: string, night: Night): string[] => {
  const { day, night: cold } = warmthOf(id)
  return [
    cold <= 10
      ? 'Issiq kurtka va paypoq: o‘tovda tun salqin'
      : 'Yengil kurtka: cho‘lda kechasi salqin',
    day >= 30 ? 'Keng shlyapa va quyosh kremi' : 'Shamolda yuzni yopadigan ro‘mol',
    'Yopiq poyabzal: qum sandalga kiradi',
    night.dark >= 180
      ? 'Qizil nurli fonar: yulduzlarga xalaqit bermaydi'
      : 'Shtativ: oy yorug‘ida surat olasiz',
  ]
}
