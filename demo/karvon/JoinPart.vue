<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { normalizePhone } from '../shared/phone'
import CamelRow from './CamelRow.vue'
import { chosen, chosenId, FREE, people, price, riding } from './state'
import { dayName, GROUP_FROM, money, priceFor, spanName } from './tours'

const name = ref('')
const phone = ref('')
const errors = ref<{ name?: string; phone?: string }>({})
const isDone = ref(false)
watch(name, () => (errors.value.name = undefined))
watch(phone, () => (errors.value.phone = undefined))
const form = useTemplateRef<HTMLFormElement>('form')
const answer = useTemplateRef<HTMLElement>('answer')

const submit = async (): Promise<void> => {
  errors.value = {
    name: name.value.trim().length < 2 ? 'Ismingizni yozing.' : undefined,
    phone: normalizePhone(phone.value)
      ? undefined
      : 'Raqamni to‘liq yozing: 9 ta raqam, masalan 90 123 45 67.',
  }
  await nextTick()
  if (errors.value.name ?? errors.value.phone) {
    form.value?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()
    return
  }
  isDone.value = true
  await nextTick()
  answer.value?.focus()
}
</script>

<template>
  <section id="yozilish" class="join">
    <svg class="ridge" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
      <path
        class="far"
        d="M0 150C180 96 300 40 470 34C640 28 700 122 880 128C1060 134 1200 62 1440 92V220H0Z"
      />
      <path
        d="M0 196C260 206 420 120 640 104C860 88 980 176 1140 182C1270 186 1350 150 1440 128V220H0Z"
      />
    </svg>

    <div v-if="isDone" ref="answer" class="inside" tabindex="-1">
      <h2>Karvonda joyingiz bor, {{ name.trim() }}</h2>
      <CamelRow :riding="riding" :yours="people" />
      <p class="lead">
        {{ spanName(chosen.id) }}, {{ people }} kishi, jami {{ money(price.total) }}. Bu konsept
        sayt: ma’lumot saqlanmadi va hech qayerga yuborilmadi.
      </p>
      <button type="button" class="button is-big" @click="isDone = false">O‘zgartirish</button>
    </div>

    <form v-else ref="form" class="inside" novalidate @submit.prevent="submit">
      <h2 class="hidden">Karvonga yozilish</h2>
      <p class="sentence">
        Biz
        <span class="count">
          <button
            type="button"
            aria-label="Bir kishi kam"
            :disabled="people <= 1"
            @click="people--"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" /></svg>
          </button>
          <output aria-label="Necha kishi">{{ people }}</output>
          <button
            type="button"
            aria-label="Bir kishi ko‘p"
            :disabled="people >= chosen.left"
            @click="people++"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
          </button>
        </span>
        kishimiz,
        <select v-model="chosenId" aria-label="Yo‘lga chiqish kuni">
          <option v-for="tour in FREE" :key="tour.id" :value="tour.id">
            {{ dayName(tour.id) }}
          </option>
        </select>
        kuni yo‘lga chiqamiz. Ismim
        <input
          v-model="name"
          class="name"
          name="ism"
          autocomplete="given-name"
          aria-label="Ismingiz"
          placeholder="Aziza"
          :aria-invalid="!!errors.name"
          :aria-describedby="errors.name ? 'ism-xato' : undefined"
        />, raqamim
        <input
          v-model="phone"
          class="phone"
          name="telefon"
          type="tel"
          autocomplete="tel"
          aria-label="Telefon raqamingiz"
          placeholder="90 123 45 67"
          :aria-invalid="!!errors.phone"
          :aria-describedby="errors.phone ? 'telefon-xato' : undefined"
        />.
      </p>
      <div v-if="errors.name ?? errors.phone" class="errors">
        <p v-if="errors.name" id="ism-xato">{{ errors.name }}</p>
        <p v-if="errors.phone" id="telefon-xato">{{ errors.phone }}</p>
      </div>

      <CamelRow :riding="riding" :yours="people" />
      <div class="total">
        <p aria-live="polite">
          <b>{{ money(price.total) }}</b>
          <template v-if="people >= GROUP_FROM">
            Har biringizga {{ money(price.each) }}, to‘rt kishidan boshlab arzon.
          </template>
          <template v-else-if="people === 1">Alohida xona narxi ham shu ichida.</template>
          <template v-else>
            Har biringizga {{ money(price.each) }}. {{ GROUP_FROM }} kishidan
            {{ money(priceFor(GROUP_FROM).each) }}.
          </template>
        </p>
        <button class="button is-big">Karvonga yozilish</button>
      </div>
    </form>
  </section>
</template>
