<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { normalizePhone } from '../shared/phone'
import { bookingHours, isTaken, tables, type Table } from './schedule'

const props = defineProps<{ now: number }>()

const weekdays = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']

const today = new Date()
const days = Array.from({ length: 7 }, (_, offset) => {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  const name = weekdays[date.getDay()] ?? ''
  return {
    offset,
    number: date.getDate(),
    label: offset === 0 ? 'Bugun' : offset === 1 ? 'Ertaga' : name,
  }
}).filter(({ offset }) => bookingHours(offset === 0, props.now).length > 0)

const day = ref(days[0]?.offset ?? 1)
const hours = computed(() => bookingHours(day.value === 0, props.now))
const hour = ref(hours.value.includes('19:00') ? '19:00' : (hours.value[0] ?? '19:00'))
const guests = ref(4)
const picked = ref<string | null>(null)
const name = ref('')
const phone = ref('')
const errors = ref<{ table?: string; name?: string; phone?: string }>({})
const isDone = ref(false)
const confirmation = ref<HTMLElement | null>(null)

watch(hours, (available) => {
  if (!available.includes(hour.value)) hour.value = available[0] ?? '19:00'
})

type State = 'free' | 'taken' | 'small'
const stateOf = (table: Table): State => {
  if (table.seats < guests.value) return 'small'
  const { number } = days.find(({ offset }) => offset === day.value) ?? { number: 1 }
  return isTaken(table, number, hour.value) ? 'taken' : 'free'
}

const free = computed(() => tables.filter((table) => stateOf(table) === 'free'))
const pickedTable = computed(() => tables.find(({ id }) => id === picked.value))

// A table that no longer fits the party or the hour cannot stay chosen.
watch([day, hour, guests], () => {
  if (pickedTable.value && stateOf(pickedTable.value) !== 'free') picked.value = null
})

const pick = (table: Table): void => {
  if (stateOf(table) !== 'free') return
  picked.value = table.id
  errors.value.table = undefined
}

const submit = async (): Promise<void> => {
  errors.value = {
    table: picked.value ? undefined : 'Bo‘sh stollardan birini tanlang.',
    name: name.value.trim().length < 2 ? 'Ismingizni yozing.' : undefined,
    phone: normalizePhone(phone.value)
      ? undefined
      : 'Raqamni to‘liq yozing: 9 ta raqam, masalan 90 123 45 67.',
  }
  if (Object.values(errors.value).some(Boolean)) {
    await nextTick()
    document.querySelector<HTMLElement>('.booking [aria-invalid=true]')?.focus()
    return
  }
  isDone.value = true
  await nextTick()
  confirmation.value?.focus()
}
</script>

<template>
  <div v-if="isDone" ref="confirmation" class="done" tabindex="-1">
    <h3>{{ name.trim() }}, stolingiz band qilindi</h3>
    <p class="done-when">
      {{ days.find(({ offset }) => offset === day)?.label }}, soat {{ hour }}, {{ guests }} kishi,
      {{ pickedTable?.zone.toLowerCase() }} {{ picked }}
    </p>
    <p>Kechiksangiz, stolni 20 daqiqa ushlab turamiz.</p>
    <p class="note">Bu konsept sayt: ma’lumot saqlanmadi va hech qayerga yuborilmadi.</p>
    <button type="button" class="plain" @click="isDone = false">O‘zgartirish</button>
  </div>

  <form v-else novalidate @submit.prevent="submit">
    <div class="when">
      <label>
        Kun
        <select v-model="day">
          <option v-for="item in days" :key="item.offset" :value="item.offset">
            {{ item.label }}, {{ item.number }}
          </option>
        </select>
      </label>
      <label>
        Soat
        <select v-model="hour">
          <option v-for="item in hours" :key="item">{{ item }}</option>
        </select>
      </label>
      <div class="guests" role="group" aria-label="Mehmonlar soni">
        <span>Necha kishi</span>
        <div>
          <button
            type="button"
            aria-label="Kamaytirish"
            :disabled="guests <= 1"
            @click="guests -= 1"
          >
            −
          </button>
          <output aria-live="polite">{{ guests }}</output>
          <button
            type="button"
            aria-label="Ko‘paytirish"
            :disabled="guests >= 10"
            @click="guests += 1"
          >
            +
          </button>
        </div>
      </div>
    </div>

    <!-- The plan is for pointing at; the list under it does the same job for keyboards. -->
    <svg class="plan" viewBox="0 0 760 420" aria-hidden="true">
      <rect x="2" y="2" width="426" height="416" rx="10" class="yard" />
      <rect x="440" y="2" width="318" height="416" rx="10" class="hall" />
      <path d="M752 60v320" class="glass" />
      <path d="M434 175v70" class="door" />
      <circle cx="318" cy="292" r="62" class="crown" />
      <circle cx="338" cy="270" r="34" class="crown" />
      <circle cx="318" cy="292" r="9" class="trunk" />
      <text x="24" y="398">Hovli, tut tagida</text>
      <text x="462" y="398">Zal</text>

      <g
        v-for="table in tables"
        :key="table.id"
        class="table"
        :class="[stateOf(table), { picked: table.id === picked }]"
        :transform="`translate(${table.x} ${table.y})`"
        @click="pick(table)"
      >
        <template v-if="table.zone === 'So‘ri'">
          <rect x="-82" y="-62" width="164" height="124" rx="6" class="seat" />
          <rect x="-38" y="-28" width="76" height="56" rx="4" class="top" />
        </template>
        <template v-else-if="table.zone === 'Zal'">
          <rect
            v-for="i in table.seats"
            :key="i"
            :x="-34 + Math.floor((i - 1) / 2) * (table.seats === 6 ? 26 : 38)"
            :y="i % 2 ? -42 : 26"
            width="18"
            height="16"
            rx="5"
            class="seat"
          />
          <rect x="-42" y="-26" width="84" height="52" rx="6" class="top" />
        </template>
        <template v-else>
          <circle cx="-30" cy="0" r="10" class="seat" />
          <circle cx="30" cy="0" r="10" class="seat" />
          <circle r="24" class="top" />
        </template>
        <text class="id" text-anchor="middle" dy="6">{{ table.id }}</text>
      </g>
    </svg>

    <fieldset class="tables" :aria-invalid="Boolean(errors.table)" tabindex="-1">
      <legend>{{ guests }} kishiga bo‘sh stollar</legend>
      <p v-if="free.length === 0">
        Bu soatga joy qolmagan. Boshqa soatni tanlang yoki kishilar sonini kamaytiring.
      </p>
      <label v-for="table in free" :key="table.id">
        <input v-model="picked" type="radio" name="table" :value="table.id" @change="pick(table)" />
        <span>{{ table.zone }} {{ table.id }}, {{ table.seats }} o‘rin</span>
      </label>
      <p v-if="errors.table" class="error" role="alert">{{ errors.table }}</p>
    </fieldset>

    <div class="who">
      <label>
        Ismingiz
        <input v-model="name" autocomplete="name" :aria-invalid="Boolean(errors.name)" />
        <span v-if="errors.name" class="error" role="alert">{{ errors.name }}</span>
      </label>
      <label>
        Telefon
        <input
          v-model="phone"
          type="tel"
          autocomplete="tel"
          placeholder="90 123 45 67"
          :aria-invalid="Boolean(errors.phone)"
        />
        <span v-if="errors.phone" class="error" role="alert">{{ errors.phone }}</span>
      </label>
      <button type="submit">Stolni band qilish</button>
    </div>
  </form>
</template>
