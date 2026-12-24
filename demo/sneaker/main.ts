import '@fontsource-variable/unbounded'
import '@fontsource-variable/onest'
import './style.css'
import type { Layer, Part } from './shoe'
import { parseLength, sizeFor, sizes } from './sizes'
import { createStage } from './stage'

const find = <T extends Element>(selector: string): T => {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

type Paint = Record<Part, string>

interface Colourway {
  name: string
  stage: string
  ink: string
  paint: Paint
}

const colourways: Colourway[] = [
  {
    name: 'Anor',
    stage: '#d3203f',
    ink: '#ffffff',
    paint: { upper: '#fbf1ec', panels: '#8a0f2a', laces: '#ffc2b5', sole: '#fff7f2' },
  },
  {
    name: 'Feruza',
    stage: '#087f80',
    ink: '#ffffff',
    paint: { upper: '#bfe8df', panels: '#06434d', laces: '#ff9d2e', sole: '#ffffff' },
  },
  {
    name: 'Za’faron',
    stage: '#f5a300',
    ink: '#2b1600',
    paint: { upper: '#4a2512', panels: '#ffb21f', laces: '#fff1d0', sole: '#fff1d0' },
  },
  {
    name: 'Paxta',
    stage: '#dbe2e5',
    ink: '#14181a',
    paint: { upper: '#ffffff', panels: '#20262a', laces: '#20262a', sole: '#ffffff' },
  },
]

const swatches: [name: string, hex: string][] = [
  ['Oq', '#ffffff'],
  ['Qora', '#20262a'],
  ['Anor', '#d3203f'],
  ['Za’faron', '#ffb21f'],
  ['Feruza', '#0d9c9a'],
  ['Lojuvard', '#2b4fd8'],
  ['Yong‘oq', '#7a4526'],
  ['Shaftoli', '#ffb3a3'],
]

const parts: [part: Part, name: string][] = [
  ['upper', 'Ustki qism'],
  ['panels', 'Qoplama'],
  ['laces', 'Bog‘ich'],
  ['sole', 'Taglik'],
]

/** Side of the shoe the label stands on, so labels never cover the heading. */
const onLeft: Layer[] = ['insole', 'outsole']

const layers: [layer: Layer, name: string, detail: string][] = [
  ['laces', 'Bog‘ich', 'Mumlangan paxta, o‘zi yechilib ketmaydi'],
  ['panels', 'Qoplama', 'Tovon va uchini zarbadan saqlaydi'],
  ['upper', 'Ustki qism', 'To‘qima, havo o‘tkazadi'],
  ['insole', 'Patak', 'Olib yuvsa bo‘ladi'],
  ['midsole', 'Ko‘pik', 'Tovonda 44\u00a0mm, uchida 31\u00a0mm'],
  ['outsole', 'Rezina', 'Ho‘l asfaltda ham ushlaydi'],
]

/* ---------- State ---------- */

const first = colourways[0] as Colourway
const state: { colourway: number | null; part: Part; paint: Paint; size: number | null } = {
  colourway: 0,
  part: 'upper',
  paint: { ...first.paint },
  size: null,
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const stage = createStage(find<HTMLCanvasElement>('#shoe'), reducedMotion)
if (!stage) find('#stage').classList.add('no-webgl')

const flood = ({ stage: background, ink }: Colourway): void => {
  document.documentElement.style.setProperty('--stage', background)
  document.documentElement.style.setProperty('--ink', ink)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', background)
}

const repaint = (): void => {
  for (const [part] of parts) stage?.setColor(part, state.paint[part])
}

/* ---------- Paint panel ---------- */

const paintForm = find<HTMLFormElement>('#paint')

const swatchButtons = (): string =>
  swatches
    .map(
      ([name, hex]) => `
        <label class="swatch" title="${name}">
          <input type="radio" name="swatch" value="${hex}" aria-label="${name}"
            ${state.paint[state.part] === hex ? 'checked' : ''} />
          <span style="--swatch: ${hex}"></span>
        </label>`,
    )
    .join('')

paintForm.innerHTML = `
  <fieldset class="ways">
    <legend>Tayyor ranglar</legend>
    ${colourways
      .map(
        ({ name, paint, stage: background }, index) => `
          <label class="way">
            <input type="radio" name="way" value="${index}" ${index === 0 ? 'checked' : ''} />
            <span>
              <i style="background: linear-gradient(90deg, ${background} 0 40%, ${paint.upper} 40% 70%, ${paint.panels} 70%)"></i>
              ${name}
            </span>
          </label>`,
      )
      .join('')}
  </fieldset>
  <fieldset class="parts">
    <legend>Yoki o‘zingiz bo‘yang</legend>
    ${parts
      .map(
        ([part, name], index) => `
          <label class="part">
            <input type="radio" name="part" value="${part}" ${index === 0 ? 'checked' : ''} />
            <span>${name}</span>
          </label>`,
      )
      .join('')}
  </fieldset>
  <fieldset class="swatches">
    <legend class="visually-hidden">Qism rangi</legend>
    <div id="swatches">${swatchButtons()}</div>
  </fieldset>`

paintForm.addEventListener('submit', (event) => event.preventDefault())
paintForm.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement

  if (input.name === 'way') {
    const way = colourways[Number(input.value)]
    if (!way) return
    state.colourway = Number(input.value)
    state.paint = { ...way.paint }
    flood(way)
    repaint()
    find('#swatches').innerHTML = swatchButtons()
  }

  if (input.name === 'part') {
    state.part = input.value as Part
    find('#swatches').innerHTML = swatchButtons()
  }

  if (input.name === 'swatch') {
    state.paint[state.part] = input.value
    stage?.setColor(state.part, input.value)
    // Once a part is repainted it is no longer one of the ready-made ones.
    state.colourway = null
    paintForm
      .querySelectorAll<HTMLInputElement>('input[name=way]')
      .forEach((way) => (way.checked = false))
  }

  renderChoice()
})

/* ---------- Taking it apart ---------- */

find('#layer-list').innerHTML = layers
  .map(([, name, detail]) => `<li>${name}: ${detail}</li>`)
  .join('')

const labels = find<HTMLElement>('#labels')
labels.innerHTML = `<svg>${layers.map(() => '<path />').join('')}</svg>${layers
  .map(
    ([layer, name, detail]) =>
      `<p class="${onLeft.includes(layer) ? 'left' : 'right'}"><strong>${name}</strong><span>${detail}</span></p>`,
  )
  .join('')}`
const labelNodes = [...labels.querySelectorAll<HTMLElement>('p')]
const lineNodes = [...labels.querySelectorAll<SVGPathElement>('path')]

stage?.onFrame((spots, explode) => {
  // Labels wait until the layers are far enough apart to point at.
  const shown = Math.min(1, Math.max(0, (explode - 0.7) / 0.25))
  labels.style.opacity = String(shown)
  if (shown === 0) return

  layers.forEach(([layer], index) => {
    const node = labelNodes[index]
    const line = lineNodes[index]
    if (!node || !line) return
    const { x, y } = spots[layer]
    node.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`
    const isLeft = onLeft.includes(layer)
    const edge = isLeft ? node.offsetLeft + node.offsetWidth + 12 : node.offsetLeft - 12
    // On a phone the label reaches the shoe by itself.
    const hasRoom = isLeft ? edge < x - 16 : edge > x + 16
    line.setAttribute('d', hasRoom ? `M${edge} ${y}H${x}` : '')
  })
})

const layersSection = find<HTMLElement>('.layers')
const onScroll = (): void => {
  const { top } = layersSection.getBoundingClientRect()
  const viewport = window.innerHeight
  // Starts as the section enters, finishes when it fills the screen.
  const progress = Math.min(1, Math.max(0, (viewport * 0.85 - top) / (viewport * 0.85)))
  stage?.setExplode(reducedMotion ? Math.round(progress) : progress * progress * (3 - 2 * progress))
  document.documentElement.style.setProperty('--apart', progress.toFixed(3))
}
window.addEventListener('scroll', onScroll, { passive: true })
window.addEventListener('resize', onScroll)

/* ---------- Size and order ---------- */

const orderForm = find<HTMLFormElement>('#order-form')
orderForm.innerHTML = `
  <div class="measure">
    <label for="length">Oyog‘ingiz uzunligi, sm</label>
    <input id="length" inputmode="decimal" placeholder="26,5" aria-describedby="length-help" />
    <p id="length-help" aria-live="polite">Devorga tovoningizni tirab turing, eng uzun barmoqqacha o‘lchang.</p>
  </div>
  <fieldset>
    <legend>EU o‘lcham</legend>
    <div class="sizes">
      ${sizes
        .map(
          (size) => `
            <label class="size">
              <input type="radio" name="size" value="${size}" /><span>${size}</span>
            </label>`,
        )
        .join('')}
    </div>
    <p class="error" id="size-error" role="alert"></p>
  </fieldset>
  <div class="checkout">
    <p id="choice"></p>
    <button type="submit">Savatga qo‘shish</button>
    <p id="added" role="status"></p>
  </div>`

const colourName = (hex: string): string =>
  swatches.find(([, value]) => value === hex)?.[0].toLowerCase() ?? 'asl rang'

function renderChoice(): void {
  const way = state.colourway === null ? null : colourways[state.colourway]
  const look = way
    ? way.name
    : parts
        .map(([part, name]) => `${name.toLowerCase()} ${colourName(state.paint[part])}`)
        .join(', ')
  find('#choice').textContent = `Qadam Bir, ${look}${state.size ? `, ${state.size}-o‘lcham` : ''}`
  find('#added').textContent = ''
}

const pickSize = (size: number): void => {
  state.size = size
  const input = orderForm.querySelector<HTMLInputElement>(`input[value="${size}"]`)
  if (input) input.checked = true
  find('#size-error').textContent = ''
  renderChoice()
}

find<HTMLInputElement>('#length').addEventListener('input', (event) => {
  const raw = (event.target as HTMLInputElement).value
  const help = find('#length-help')
  const length = parseLength(raw)

  if (raw.trim() === '') {
    help.textContent = 'Devorga tovoningizni tirab turing, eng uzun barmoqqacha o‘lchang.'
    return
  }
  // Two digits are needed before the number means anything.
  if (length !== null && length < 10) return

  const size = length === null ? null : sizeFor(length)
  help.textContent =
    length === null
      ? 'Faqat raqam yozing, masalan 26,5.'
      : size
        ? `Sizga ${size}-o‘lcham to‘g‘ri keladi.`
        : 'Bizda 22,5 dan 28,5 sm gacha o‘lcham bor.'
  if (size) pickSize(size)
})

orderForm.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement
  if (input.name === 'size') pickSize(Number(input.value))
})

orderForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!state.size) {
    find('#size-error').textContent = 'Avval o‘lcham tanlang.'
    orderForm.querySelector<HTMLInputElement>('input[name=size]')?.focus()
    return
  }
  find('#added').textContent = 'Savatga qo‘shildi. Bu konsept, haqiqiy buyurtma yaratilmadi.'
})

flood(first)
repaint()
renderChoice()
onScroll()
