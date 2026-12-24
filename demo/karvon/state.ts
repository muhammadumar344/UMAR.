import { computed, ref, shallowRef } from 'vue'
import { GROUP, priceFor, TOURS, yurtNight, type Tour } from './tours'

/** Place on the journey that the screen shows now, and the horizon and sky that go with it. */
export const at = shallowRef(0)

export const FREE = TOURS.filter(({ left }) => left > 0)
const first = FREE.find(({ id }) => id === '2027-04-10') ?? FREE[0]!

export const chosenId = ref(first.id)
export const chosen = computed<Tour>(() => TOURS.find(({ id }) => id === chosenId.value) ?? first)
export const night = computed(() => yurtNight(chosen.value.id))

const wanted = ref(2)
/** Never more people than there are free places in the chosen caravan. */
export const people = computed({
  get: () => Math.min(wanted.value, chosen.value.left),
  set: (count: number) => (wanted.value = Math.min(Math.max(count, 1), chosen.value.left)),
})
export const price = computed(() => priceFor(people.value))
export const riding = computed(() => GROUP - chosen.value.left)
