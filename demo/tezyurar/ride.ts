/**
 * The courier's way, in film clips and metres.
 * a: up to the crossing, b: onto it, then one of three ways, z: into the dead end with four gates,
 * e: through the gate, which opens for him.
 */
import type { GateId, PlaceId } from './order.ts'

export type Clip = 'a' | 'b' | 'c' | 't' | 'o' | 'z' | 'e'

/** What the courier is doing, or what he is asking the visitor. */
export type Phase =
  | 'ready' // the gate is open, he has not started
  | 'a'
  | 'cross' // which landmark?
  | 'b'
  | 'branch'
  | 'z'
  | 'pick' // which gate?
  | 'enter'
  | 'end'

export const branchOf: Record<PlaceId, 'c' | 't' | 'o'> = {
  chinor: 'c',
  choyxona: 't',
  dorixona: 'o',
}

const METRES: Record<Clip, number> = { a: 56, b: 20, c: 62, t: 67, o: 58, z: 23, e: 0 }
const FIRST_MINUTES = 7

export const clipOf = (phase: Phase, place: PlaceId): Clip | null => {
  if (phase === 'a' || phase === 'b' || phase === 'z') return phase
  if (phase === 'enter') return 'e'

  return phase === 'branch' ? branchOf[place] : null
}

/** Where a clip leads when it ends. */
export const afterClip = (phase: Phase): Phase => {
  switch (phase) {
    case 'a':
      return 'cross'
    case 'b':
      return 'branch'
    case 'branch':
      return 'z'
    case 'z':
      return 'pick'
    case 'enter':
      return 'end'
    default:
      return phase
  }
}

const way = (place: PlaceId): Clip[] => ['a', 'b', branchOf[place], 'z']

export const length = (place: PlaceId): number =>
  way(place).reduce((m, clip) => m + METRES[clip], 0)

/** Metres behind him: whole clips before this one and a part `t` (0…1) of it. */
export const travelled = (phase: Phase, place: PlaceId, t: number): number => {
  const order: Record<Phase, number> = {
    ready: 0,
    a: 0,
    cross: 1,
    b: 1,
    branch: 2,
    z: 3,
    pick: 4,
    enter: 4,
    end: 4,
  }
  const clips = way(place)
  const done = clips.slice(0, order[phase]).reduce((m, clip) => m + METRES[clip], 0)
  const now = clipOf(phase, place)

  return done + (now ? METRES[now] * Math.max(0, Math.min(1, t)) : 0)
}

/** Whole minutes to wait. It never says 0 while he is still looking for the gate. */
export const minutesLeft = (phase: Phase, place: PlaceId, t: number): number => {
  if (phase === 'enter' || phase === 'end') return 0
  const left = 1 - travelled(phase, place, t) / length(place)

  return Math.max(1, Math.ceil(FIRST_MINUTES * left))
}

export interface Spot {
  /** m is the road everybody takes, the rest are the three ways after the crossing. */
  way: 'm' | 'c' | 't' | 'o'
  at: number
}

/** The same place on the picture from above. */
export const seenFromAbove = (phase: Phase, place: PlaceId, t: number): Spot => {
  const main = METRES.a + METRES.b
  const m = travelled(phase, place, t)
  if (m <= main) return { way: 'm', at: m / main }

  return {
    way: branchOf[place],
    at: Math.min(1, (m - main) / (length(place) - main)),
  }
}

export const STOPS = ['Yo‘lda', 'Chorraha', 'Berk ko‘cha', 'Darvoza'] as const

/** Index of the stop he is at or heading from. */
export const stopOf = (phase: Phase): number => {
  switch (phase) {
    case 'ready':
    case 'a':
      return 0
    case 'cross':
    case 'b':
    case 'branch':
      return 1
    case 'z':
    case 'pick':
      return 2
    default:
      return 3
  }
}

export type Answer = 'yes' | 'no' | 'ignored'

/** Did the visitor point at the thing the customer named? Only counts while he is asking. */
export const point = (
  phase: Phase,
  what: PlaceId | GateId,
  place: PlaceId,
  gate: GateId,
): Answer => {
  if (phase === 'cross') return what === place ? 'yes' : 'no'
  if (phase === 'pick') return what === gate ? 'yes' : 'no'

  return 'ignored'
}
