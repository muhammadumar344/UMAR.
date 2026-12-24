import '@fontsource-variable/rubik'
import './style.css'
import { normalizePhone } from '../shared/phone'
import { drawChart } from './chart'
import {
  formatRange,
  formatSum,
  freeSlots,
  recommend,
  symptoms,
  toothName,
  type Symptom,
} from './logic'

const find = <T extends Element>(selector: string): T => {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

const state: { tooth: number | null; symptom: Symptom | null; day: number; slot: string | null } = {
  tooth: null,
  symptom: null,
  day: 0,
  slot: null,
}

/* ---------- Tooth chart and advice ---------- */

const reading = find<HTMLElement>('#reading')
const advice = find<HTMLElement>('#advice')

const chart = drawChart(find<SVGSVGElement>('#chart'), (tooth) => {
  state.tooth = tooth
  state.symptom = null
  chart.select(tooth)
  renderReading()
  renderAdvice()
})

const renderReading = (): void => {
  reading.innerHTML =
    state.tooth === null
      ? '<p>Og‘riyotgan tishni bosing</p>'
      : `<strong>${state.tooth}</strong><p>${toothName(state.tooth)}</p>`
}

const renderAdvice = (): void => {
  const { tooth, symptom } = state

  if (tooth === null) {
    advice.innerHTML = ''
    return
  }

  const result = symptom ? recommend(tooth, symptom) : null

  advice.innerHTML = `
    <fieldset>
      <legend>${tooth}-tishga nima bo‘ldi?</legend>
      <div class="chips">
        ${symptoms
          .map(
            ({ id, label }) => `
              <label class="chip">
                <input type="radio" name="symptom" value="${id}" ${id === symptom ? 'checked' : ''} />
                <span>${label}</span>
              </label>`,
          )
          .join('')}
      </div>
    </fieldset>
    <div aria-live="polite">
      ${
        result
          ? `<div class="result">
              <h2>${result.service}</h2>
              <p>${result.detail}</p>
              <p class="price">${formatRange(result)}</p>
              <p class="small">Qabul ${result.minutes} daqiqa. Aniq tashxisni shifokor ko‘rikda qo‘yadi.</p>
              <a class="button" href="#booking">Shu bilan yozilish</a>
            </div>`
          : ''
      }
    </div>`
}

advice.addEventListener('change', (event) => {
  state.symptom = (event.target as HTMLInputElement).value as Symptom
  renderAdvice()
  // Re-rendering drops focus; put it back where the person was.
  advice.querySelector<HTMLInputElement>('input:checked')?.focus()
  renderReason()
})

/* ---------- Prices ---------- */

const priceGroups: { title: string; items: [name: string, minutes: number, from: number][] }[] = [
  {
    title: 'Davolash',
    items: [
      ['Ko‘rik, rentgen va reja', 40, 100_000],
      ['Kariesni davolash', 60, 350_000],
      ['Kanal davolash', 60, 500_000],
      ['Tish olish', 30, 200_000],
    ],
  },
  {
    title: 'Tiklash',
    items: [
      ['Estetik restavratsiya', 90, 600_000],
      ['Toj', 60, 1_200_000],
      ['Implant', 90, 5_000_000],
    ],
  },
  {
    title: 'Parvarish',
    items: [
      ['Professional tozalash', 60, 350_000],
      ['Oqartirish', 90, 1_500_000],
      ['Bolalar ko‘rigi, 14 yoshgacha', 30, 0],
    ],
  },
]

find('#price-list').innerHTML = priceGroups
  .map(
    ({ title, items }) => `
      <table>
        <caption>${title}</caption>
        <thead class="visually-hidden">
          <tr><th scope="col">Xizmat</th><th scope="col">Vaqti</th><th scope="col">Narxi</th></tr>
        </thead>
        <tbody>
          ${items
            .map(
              ([name, minutes, from]) => `
                <tr>
                  <th scope="row">${name}</th>
                  <td>${minutes} daqiqa</td>
                  <td>${from === 0 ? 'Bepul' : `${formatSum(from)}dan`}</td>
                </tr>`,
            )
            .join('')}
        </tbody>
      </table>`,
  )
  .join('')

/* ---------- Booking ---------- */

const weekdays = ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Shan']
const months = [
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

const now = new Date()
const days = Array.from({ length: 8 }, (_, offset) => {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return { date, slots: freeSlots(date, now) }
})
state.day = Math.max(
  0,
  days.findIndex(({ slots }) => slots.length > 0),
)

const form = find<HTMLFormElement>('#form')

form.innerHTML = `
  <p class="reason" id="reason"></p>
  <fieldset>
    <legend>Kun</legend>
    <div class="days">
      ${days
        .map(
          ({ date, slots }, index) => `
            <label class="day">
              <input type="radio" name="day" value="${index}"
                ${index === state.day ? 'checked' : ''} ${slots.length ? '' : 'disabled'} />
              <span><small>${index === 0 ? 'Bugun' : weekdays[date.getDay()]}</small>${date.getDate()}</span>
            </label>`,
        )
        .join('')}
    </div>
  </fieldset>
  <fieldset>
    <legend>Soat</legend>
    <div class="slots" id="slots"></div>
    <p class="error" id="slot-error" role="alert"></p>
  </fieldset>
  <div class="fields">
    <div class="field">
      <label for="name">Ismingiz</label>
      <input id="name" name="name" autocomplete="name" aria-describedby="name-error" />
      <p class="error" id="name-error" role="alert"></p>
    </div>
    <div class="field">
      <label for="phone">Telefon</label>
      <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"
        placeholder="90 123 45 67" aria-describedby="phone-error" />
      <p class="error" id="phone-error" role="alert"></p>
    </div>
  </div>
  <button class="button" type="submit">Qabulga yozilish</button>`

const renderReason = (): void => {
  const { tooth, symptom } = state
  find('#reason').textContent =
    tooth && symptom
      ? `${tooth}-tish, ${recommend(tooth, symptom).service.toLowerCase()}`
      : 'Ko‘rik, rentgen va reja'
}

const renderSlots = (): void => {
  const slots = days[state.day]?.slots ?? []
  if (state.slot && !slots.includes(state.slot)) state.slot = null
  find('#slots').innerHTML = slots
    .map(
      (slot) => `
        <label class="slot">
          <input type="radio" name="slot" value="${slot}" ${slot === state.slot ? 'checked' : ''} />
          <span>${slot}</span>
        </label>`,
    )
    .join('')
}

form.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement
  if (input.name === 'day') {
    state.day = Number(input.value)
    renderSlots()
  }
  if (input.name === 'slot') {
    state.slot = input.value
    find('#slot-error').textContent = ''
  }
})

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const name = find<HTMLInputElement>('#name')
  const phone = find<HTMLInputElement>('#phone')
  const number = normalizePhone(phone.value)

  const problems: [selector: string, message: string, field: HTMLElement | null][] = [
    [
      '#slot-error',
      state.slot ? '' : 'Soatni tanlang.',
      form.querySelector<HTMLElement>('input[name=slot]'),
    ],
    ['#name-error', name.value.trim().length < 2 ? 'Ismingizni yozing.' : '', name],
    [
      '#phone-error',
      number ? '' : 'Raqamni to‘liq yozing: 9 ta raqam, masalan 90 123 45 67.',
      phone,
    ],
  ]

  for (const [selector, message, field] of problems) {
    find(selector).textContent = message
    field?.setAttribute('aria-invalid', String(message !== ''))
  }

  const first = problems.find(([, message]) => message)
  if (first) {
    first[2]?.focus()
    return
  }

  const date = days[state.day]?.date ?? now
  const summary = document.createElement('div')
  summary.className = 'confirmed'
  summary.tabIndex = -1
  summary.innerHTML = `
    <h3></h3>
    <p class="when">${date.getDate()}-${months[date.getMonth()]}, soat ${state.slot}</p>
    <p>${find('#reason').textContent}. Tasdiqlash uchun ${number} raqamiga qo‘ng‘iroq qilinadi.</p>
    <p class="small">Bu konsept sayt: ma’lumot saqlanmadi va hech qayerga yuborilmadi.</p>`
  // The name is typed by a person, so it goes in as text.
  const heading = summary.querySelector('h3')
  if (heading) heading.textContent = `${name.value.trim()}, sizni kutamiz`
  form.replaceChildren(summary)
  summary.focus()
})

renderReading()
renderAdvice()
renderReason()
renderSlots()
