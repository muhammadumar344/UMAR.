<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import data from './film.json'
import { Film, type Pose } from './film.ts'
import { loadImage } from './gl.ts'
import { gateOf, gates, placeOf, places } from './order.ts'
import type { GateId, PlaceId } from './order.ts'
import { afterClip, branchOf, type Clip, clipOf, point } from './ride.ts'
import { gate, go, heard, isCalm, part, phase, place, step, wrong } from './state.ts'

/** Tells the page when the gate may open, and how much of the film is here. */
const ready = defineModel<boolean>('ready', { required: true })
const loaded = defineModel<number>('loaded', { required: true })
const failed = defineModel<boolean>('failed', { required: true })

const clips = import.meta.glob<string>('./film/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
})
const sheets = import.meta.glob<string>('./img/rider-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const tracks = data.tracks as unknown as Record<Clip, Pose[] | undefined>

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const gas = useTemplateRef<HTMLElement>('gas')
const root = useTemplateRef<HTMLElement>('root')
const goal = computed<PlaceId>(() => place.value ?? 'chinor')
const speed = ref(0)
const held = ref(false)
const no = ref('')
let film: Film | null = null
let leaving: AbortController | null = null

// ---- loading: only what this order needs, and only once there is an order

const file = (clip: Clip): string =>
  clips[`./film/${clip === 'e' ? `e-${gate.value}` : clip}.mp4`] ?? ''
const needed = computed<Clip[]>(() => ['a', 'b', branchOf[goal.value], 'z', 'e'])

const load = async (list: Clip[]): Promise<void> => {
  if (!film || !leaving) return
  const { signal } = leaving
  for (const clip of list) {
    await film.load(clip, file(clip), signal)
    loaded.value = needed.value.filter((c) => film?.has(c)).length
  }
}
const loadAll = async (): Promise<void> => {
  failed.value = false
  try {
    await load(needed.value)
    const { cell, columns, foot, pole, yaws } = data.rider
    const image = await loadImage(sheets[`./img/rider-${gate.value}.webp`] ?? '')
    film?.setRiderSheet({
      image,
      cell,
      columns,
      foot,
      pole,
      yaws: yaws.map((d) => (d * Math.PI) / 180),
    })
    await film?.show('a')
    ready.value = true
  } catch (error) {
    if (!leaving?.signal.aborted) {
      console.warn(error)
      failed.value = true
    }
  }
}
defineExpose({ retry: loadAll, focus: () => gas.value?.focus({ preventScroll: true }) })

// ---- the ride

const pose = (clip: Clip, t: number): Pose | null => {
  const track = tracks[clip]
  if (!track) return null
  const at = t * (track.length - 1)
  const i = Math.min(track.length - 2, Math.floor(at))
  const a = track[i]
  const b = track[i + 1]
  if (!a || !b) return null

  return a.map((n, k) => n + ((b[k] ?? n) - n) * (at - i)) as Pose
}

const seat = (clip: Clip, t: number): void => {
  const now = pose(clip, t)
  if (!film || !now) {
    film?.setRider(null)

    return
  }
  const v = film.velocity
  const before = pose(clip, Math.max(0, t - 0.06)) ?? now
  const after = pose(clip, Math.min(1, t + 0.06)) ?? now
  const turn = Math.max(-0.26, Math.min(0.26, (after[3] - before[3]) * 1.5)) * Math.min(1, v * 1.5)
  const bump = Math.sin(t * 90) * 0.0011 * v
  const [x, y, h, yaw] = now
  film.setRider({ pose: [x, y + bump, h, yaw], lean: turn, fade: 1, lamp: 0.55 + 0.45 * v })
}

const press = (on: boolean): void => {
  held.value = on
  film?.setGas(on)
}

let pressedAt = 0
const down = (event?: PointerEvent): void => {
  if (event && event.button !== 0) return
  if (phase.value === 'ready') go('a')
  pressedAt = performance.now()
  press(true)
}
/** Holding is riding. A short tap is enough for those who do not want to hold. */
const up = (): void => {
  if (held.value && performance.now() - pressedAt > 260) press(false)
}
const key = (event: KeyboardEvent, on: boolean): void => {
  if (event.key !== ' ' && event.key !== 'Enter') return
  event.preventDefault()
  if (event.repeat) return
  if (on) down()
  else up()
}

/** Enter may still be held from riding when the question comes: that is not an answer. */
const skipHeld = (event: KeyboardEvent): void => {
  if (event.repeat) event.preventDefault()
}

const answer = (what: PlaceId | GateId): void => {
  const result = point(phase.value, what, goal.value, gate.value)
  if (result === 'ignored') return
  if (result === 'no') {
    wrong.value++
    no.value =
      phase.value === 'cross'
        ? `Bu ${placeOf(what as PlaceId).name.toLowerCase()}`
        : `Bu ${gateOf(what as GateId).said} darvoza`

    return
  }
  no.value = ''
  go(phase.value === 'cross' ? 'b' : 'enter')
  // he rides on by himself: letting go of the key that answered must not stop him
  pressedAt = performance.now()
  press(true)
  void nextTick(() => gas.value?.focus({ preventScroll: true }))
}

watch(phase, (now) => {
  const clip = clipOf(now, goal.value)
  if (clip) void film?.start(clip, now === 'a' || now === 'z' || now === 'enter')
  else if (now !== 'ready') {
    press(false)
    if (now === 'cross' || now === 'pick')
      void nextTick(() =>
        root.value?.querySelector<HTMLElement>('.spot')?.focus({ preventScroll: true }),
      )
  }
})
watch(step, (now, before) => {
  if (now === 'ride') void loadAll()
  if (before === 'door') {
    ready.value = false
    no.value = ''
  }
})
watch(
  () => [heard.gate, heard.place],
  () => {
    if (heard.gate)
      void load(heard.place ? ['a', 'b', branchOf[goal.value], 'z', 'e'] : ['a', 'b']).catch(
        () => undefined,
      )
  },
)

onMounted(() => {
  if (!canvas.value) return
  leaving = new AbortController()
  film = new Film(canvas.value, isCalm)
  film.onframe = (clip, t) => {
    part.value = t
    speed.value = film?.velocity ?? 0
    seat(clip, t)
  }
  film.onend = () => go(afterClip(phase.value))
})
onBeforeUnmount(() => {
  leaving?.abort()
  film?.dispose()
})

// ---- words

const box = ([x, y, w, h]: number[]): Record<string, string> => ({
  left: `${(x ?? 0) * 100}%`,
  top: `${(y ?? 0) * 100}%`,
  width: `${(w ?? 0) * 100}%`,
  height: `${(h ?? 0) * 100}%`,
})
/** Before the big tree comes in from the left there is more sky there. */
const start = computed(() => phase.value === 'ready' || (phase.value === 'a' && part.value < 0.3))
const late = computed(() => ['z', 'pick', 'enter', 'end'].includes(phase.value))
const lines = computed(() => {
  const p = placeOf(goal.value)

  return late.value ? [gateOf(gate.value).said, 'darvoza'] : [p.from, p.way]
})
const asks = computed(() => phase.value === 'cross' || phase.value === 'pick')
const title = computed(() => {
  if (no.value) return no.value
  if (phase.value === 'cross') return `${placeOf(goal.value).name} qayerda?`
  if (phase.value === 'pick') return 'Qaysi darvoza?'
  if (phase.value === 'enter' || phase.value === 'end') return 'Topdik!'

  return held.value ? 'Ketdik!' : 'Yurish'
})
const hint = computed(() => {
  if (asks.value) return `Mijoz “${lines.value.join(' ')}” degan`
  if (phase.value === 'enter' || phase.value === 'end')
    return `${gateOf(gate.value).name} darvoza ochildi`

  return held.value ? 'Qo‘yib yuborsangiz, Sardor to‘xtaydi' : 'Bosib turing, Sardor yuradi'
})
</script>

<template>
  <div ref="root" class="ride" :class="{ asks }">
    <div class="view" @pointerdown="!asks && down($event)" @pointerup="up" @pointercancel="up">
      <div class="picture">
        <Transition name="say" mode="out-in">
          <p :key="lines.join()" class="sentence big" :class="{ late, start }">
            <span v-for="(l, i) in lines" :key="l">{{ i ? ' ' : '' }}{{ l }}</span>
          </p>
        </Transition>
        <canvas ref="canvas" />
        <template v-if="phase === 'cross'">
          <button
            v-for="p in places"
            :key="p.id"
            type="button"
            class="spot"
            :class="p.id"
            :style="box(data.places[p.id])"
            :aria-label="p.name"
            @keydown="skipHeld"
            @click="answer(p.id)"
          />
        </template>
        <template v-if="phase === 'pick'">
          <button
            v-for="g in gates"
            :key="g.id"
            type="button"
            class="spot"
            :style="box(data.gates[g.id])"
            :aria-label="`${g.name} darvoza`"
            @keydown="skipHeld"
            @click="answer(g.id)"
          />
        </template>
      </div>
    </div>
    <component
      :is="asks ? 'div' : 'button'"
      ref="gas"
      :type="asks ? undefined : 'button'"
      class="gas"
      :class="{ held, no }"
      :style="{ '--speed': asks ? 0 : speed }"
      @pointerdown="!asks && down($event)"
      @pointerup="up"
      @pointercancel="up"
      @pointerleave="up"
      @contextmenu.prevent
      @keydown="!asks && key($event, true)"
      @keyup="!asks && key($event, false)"
    >
      <span class="small">{{ hint }}</span>
      <span class="big">{{ title }}</span>
    </component>
  </div>
</template>

<style scoped>
.ride {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  background: linear-gradient(#1b2280 0%, #5a46b8 26%, #c66bb0 42%, #ff9c78 56%);
}
.view {
  position: relative;
  overflow: hidden;
  container-type: size;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.picture {
  position: absolute;
  top: 100%;
  left: 50%;
  width: max(100cqw, 100cqh);
  aspect-ratio: 1;
  transform: translate(-50%, -100%);
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.sentence {
  position: absolute;
  top: calc(max(100cqw, 100cqh) - 100cqh + max(50px, 6.6cqh));
  left: calc(50% + 17cqw);
  font-size: min(13.6cqw, 15cqh);
  line-height: 0.82;
  text-align: center;
  white-space: nowrap;
  transform: translateX(-50%);
  transition: transform 1.8s ease-in-out;
}
.sentence.start {
  transform: translateX(calc(-50% - 11cqw));
}
.sentence.late {
  left: 50%;
  font-size: min(15cqw, 17cqh);
}
.sentence:not(.late) span {
  display: block;
}
.say-enter-active {
  transition: transform 0.6s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.say-enter-from {
  transform: translate(-50%, 130%);
}
.say-leave-active {
  transition: transform 0.35s ease-in;
}
.say-leave-to {
  transform: translate(-50%, 130%);
}
.spot {
  position: absolute;
}
.spot::before {
  content: '';
  position: absolute;
  inset: 0;
  border: 4px solid #fff;
  opacity: 0.9;
  clip-path: polygon(
    0 0,
    26px 0,
    26px 100%,
    0 100%,
    0 calc(100% - 26px),
    100% calc(100% - 26px),
    100% 100%,
    calc(100% - 26px) 100%,
    calc(100% - 26px) 0,
    100% 0,
    100% 26px,
    0 26px
  );
  animation: near 1.6s ease-in-out infinite alternate;
}
.spot:hover {
  background: rgb(255 255 255 / 16%);
}
.spot:focus-visible {
  outline-offset: 3px;
  box-shadow: none;
}
.spot.chinor {
  clip-path: inset(0);
}
@keyframes near {
  from {
    inset: 0;
  }
  to {
    inset: 5px;
  }
}
.gas {
  position: relative;
  display: grid;
  align-content: center;
  width: 100%;
  height: var(--band);
  padding: 6px var(--pad) calc(8px + env(safe-area-inset-bottom) * 0.6);
  overflow: hidden;
  background: var(--gate);
  color: var(--on);
  text-align: left;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
/* the band fills with speed, like a dial laid flat */
.gas::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--fast);
  transform: scaleX(var(--speed));
  transform-origin: 0 0;
}
.gas > span {
  position: relative;
}
.gas .small {
  font-size: 0.95em;
  font-weight: 650;
  line-height: 1.2;
}
.gas .big {
  font-size: clamp(42px, 4.6vw, 68px);
  line-height: 0.92;
  white-space: nowrap;
}
.gas.no {
  animation: shake 0.35s;
}
@keyframes shake {
  25% {
    transform: translateX(-9px);
  }
  50% {
    transform: translateX(8px);
  }
  75% {
    transform: translateX(-4px);
  }
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .sentence {
    top: calc(max(100cqw, 100cqh) - 100cqh + 44px);
  }
  .gas .small {
    display: none;
  }
  .gas .big {
    font-size: 36px;
  }
}
@media (max-aspect-ratio: 1/1) {
  .sentence {
    top: calc(max(100cqw, 100cqh) - 100cqh + 20px);
    left: calc(50% + 15.5cqw);
    font-size: min(14.2cqw, 17cqh);
  }
}
/* a tablet held upright has little sky: the words stand in one line */
@media (min-aspect-ratio: 3/5) and (max-aspect-ratio: 1/1) {
  .sentence:not(.late) {
    left: calc(50% + 14.6cqw);
    font-size: min(8.6cqw, 17cqh);
  }
  .sentence:not(.late) span {
    display: inline-block;
  }
  .sentence:not(.late) span + span {
    margin-left: 0.2em;
  }
}
</style>
