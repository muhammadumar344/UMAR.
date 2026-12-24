import { computed, reactive, ref } from 'vue'
import { count, emptyCart, type Cart, type DishId, type GateId, type PlaceId } from './order.ts'
import { minutesLeft, seenFromAbove, type Phase, type Spot } from './ride.ts'

export type Step = 'gate' | 'place' | 'food' | 'ride' | 'door'

export const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const step = ref<Step>('gate')
export const gate = ref<GateId>('kok')
export const place = ref<PlaceId | null>(null)
export const cart = ref<Cart>(emptyCart)
/** The dish on the screen: its colour fills the customer's half. */
export const shown = ref<DishId>('osh')
/** What Sardor has heard so far. */
export const heard = reactive({ gate: false, place: false })

export const phase = ref<Phase>('ready')
/** Part of the present clip that is behind him, 0…1. */
export const part = ref(0)
export const wrong = ref(0)
export const seconds = ref(0)
let sentAt = 0

const goal = computed<PlaceId>(() => place.value ?? 'chinor')
export const minutes = computed(() => minutesLeft(phase.value, goal.value, part.value))
export const spot = computed<Spot>(() => seenFromAbove(phase.value, goal.value, part.value))

export const tellGate = (): void => {
  heard.gate = true
  step.value = 'place'
}

export const tellPlace = (): void => {
  if (!place.value) return
  heard.place = true
  step.value = 'food'
}

export const send = (): void => {
  if (!count(cart.value)) return
  phase.value = 'ready'
  part.value = 0
  wrong.value = 0
  sentAt = Date.now()
  step.value = 'ride'
}

export const go = (next: Phase): void => {
  phase.value = next
  part.value = 0
  if (next === 'enter') seconds.value = Math.round((Date.now() - sentAt) / 1000)
  if (next === 'end') step.value = 'door'
}

export const again = (): void => {
  heard.gate = false
  heard.place = false
  place.value = null
  cart.value = emptyCart
  shown.value = 'osh'
  phase.value = 'ready'
  part.value = 0
  step.value = 'gate'
}

/** 41 → "41 soniya", 75 → "1 daqiqa 15 soniya" */
export const lasted = (s: number): string => {
  const m = Math.floor(s / 60)

  return [m ? `${m} daqiqa` : '', s % 60 || !m ? `${s % 60} soniya` : ''].filter(Boolean).join(' ')
}
