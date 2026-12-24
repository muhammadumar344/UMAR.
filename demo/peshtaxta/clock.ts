/** Time is counted in hours from midnight of the sample day; tomorrow 9:30 is 33.5. */
export const OPEN = 8
export const CLOSE = 22
export const HOURS = CLOSE - OPEN
export const FIRST = OPEN
/** The trip to the market, early tomorrow. */
export const MARKET = 30
export const LAST = 24 + CLOSE

export const DAYS = [
  'dushanba',
  'seshanba',
  'chorshanba',
  'payshanba',
  'juma',
  'shanba',
  'yakshanba',
]
/** The sample day is a Thursday, when many families cook osh. */
export const TODAY = 3

export const dayOf = (t: number): number => Math.floor(t / 24)
export const weekday = (day: number): number => (((TODAY + day) % 7) + 7) % 7

export const clockText = (t: number): string => {
  const minutes = Math.round((t - dayOf(t) * 24) * 60)
  const pad = (n: number): string => String(n).padStart(2, '0')

  return `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`
}

/** Clock time to the nearest ten minutes, for things that are only expected. */
export const aboutText = (t: number): string => clockText(Math.round(t * 6) / 6)

export interface Belt {
  /** Distance along the shelf, in pixels, from 8:00 of the sample day. */
  x: (t: number) => number
  t: (x: number) => number
}

/** The shelf as a ruler: open hours are `hour` pixels wide, a closed night `night` pixels. */
export const createBelt = (hour: number, night: number): Belt => {
  const full = HOURS * hour + night
  const rest = 24 - HOURS

  return {
    x: (t) => {
      const day = dayOf(t)
      const h = t - day * 24

      if (h < OPEN) return day * full - (night * (OPEN - h)) / rest
      if (h > CLOSE) return day * full + HOURS * hour + (night * (h - CLOSE)) / rest

      return day * full + (h - OPEN) * hour
    },
    t: (x) => {
      const day = Math.floor(x / full)
      const inside = x - day * full

      return inside <= HOURS * hour
        ? day * 24 + OPEN + inside / hour
        : day * 24 + CLOSE + ((inside - HOURS * hour) / night) * rest
    },
  }
}
