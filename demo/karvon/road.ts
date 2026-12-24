/** Colour of the text, of the letters on buttons and of the big name in the sky. */
export interface Look {
  ink: string
  paper: string
  word: string
  /** The same for the menu, which stands on the sky and not on the sand. */
  head: string
  headPaper: string
  /** Colour of the ground, for browsers that cannot draw the sand. */
  sand: string
}

const look = (
  sand: string,
  ink: string,
  paper: string,
  word: string,
  head = ink,
  headPaper = paper,
): Look => ({ sand, ink, paper, word, head, headPaper })

export const LOOKS: Look[] = [
  look('#f0b27c', '#4a0d2b', '#ffe6c4', '#4a0d2b'),
  look('#f1cd98', '#0b2a5e', '#fdf0cf', '#e8412c'),
  look('#4a4336', '#ffe6bd', '#062029', '#ffb23e'),
  look('#e8805d', '#33061f', '#ffd9a0', '#ffc65c', '#ffe9c4', '#4a0d2b'),
  look('#e6ad5a', '#4b1c00', '#fff1d2', '#ff5a2c'),
  look('#f5c69c', '#14235f', '#ffe9d6', '#1f3bd1'),
  look('#33403f', '#ffe6bd', '#062029', '#ffb23e'),
]

export interface Stop {
  id: string
  name: string
  /** The name in two lines, for upright screens. */
  parts: [string, string]
  km: number
}

export const STOPS: Stop[] = [
  { id: 'samarqand', name: 'Samarqand', parts: ['Samar', 'qand'], km: 0 },
  { id: 'aydarkol', name: 'Aydarko‘l', parts: ['Aydar', 'ko‘l'], km: 240 },
  { id: 'buxoro', name: 'Buxoro', parts: ['Bux', 'oro'], km: 475 },
  { id: 'qizilqum', name: 'Qizilqum', parts: ['Qizil', 'qum'], km: 700 },
  { id: 'xiva', name: 'Xiva', parts: ['Xiva', ''], km: 935 },
]

export const LENGTH = 935

/** The stop on the page that comes first is the title, the last one is the choice of a date. */
export const kmAt = (at: number): number => {
  const place = Math.min(Math.max(at - 1, 0), STOPS.length - 1)
  const from = Math.floor(place)
  const [a, b] = [STOPS[from]?.km ?? 0, STOPS[from + 1]?.km ?? LENGTH]
  return Math.round(a + (b - a) * ease(place - from))
}

/** Stands still at a stop and moves between two of them, together with the wind. */
export const ease = (t: number): number => {
  const x = Math.min(Math.max((t - 0.27) / 0.46, 0), 1)
  return x * x * (3 - 2 * x)
}

export interface Mark {
  top: number
  height: number
}

/**
 * Where on the journey the middle of the screen is: 2 means the middle of the
 * third section, 2.5 the border between the third and the fourth.
 */
export const placeAt = (middle: number, marks: Mark[]): number => {
  const last = marks.length - 1
  for (const [index, { top, height }] of marks.entries())
    if (middle < top + height || index === last)
      return Math.min(Math.max(index - 0.5 + (middle - top) / height, 0), last)
  return 0
}

/** How far the wind has carried the text of a section in, and how far out again. */
export const windAt = (at: number, index: number): { come: number; gone: number } => {
  const clamp = (v: number): number => Math.min(Math.max(v, 0), 1)
  return {
    come: index === 0 ? 1 : clamp((at - index + 0.3) / 0.12),
    gone: clamp((at - index - 0.17) / 0.12),
  }
}
