<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { fly } from './fly.ts'
import GateIcon from './GateIcon.vue'
import GateLeaves from './GateLeaves.vue'
import { address, said } from './order.ts'
import RideView from './RideView.vue'
import {
  gate,
  heard,
  isCalm,
  lasted,
  phase,
  place,
  seconds,
  send,
  shown,
  step,
  tellGate,
  tellPlace,
  wrong,
} from './state.ts'
import StepDoor from './StepDoor.vue'
import StepFood from './StepFood.vue'
import StepGate from './StepGate.vue'
import StepPlace from './StepPlace.vue'
import StepTrack from './StepTrack.vue'

const courier = useTemplateRef<HTMLElement>('courier')
const ride = useTemplateRef<InstanceType<typeof RideView>>('ride')
const ready = ref(false)
const loaded = ref(0)
const failed = ref(false)

const words = computed(() => address(gate.value, heard.place ? place.value : null))
const open = computed(() => step.value === 'ride' && ready.value)

/** Until the first word he hears, the gate of the courier has no colour. */
const speak = (from: HTMLElement, change: () => void): void => {
  if (courier.value) void fly(from, courier.value, change, isCalm)
  else change()
}

// people who use the keyboard or a screen reader go along with the order
const page = useTemplateRef<HTMLElement>('page')
watch(step, () => nextTick(() => page.value?.focus({ preventScroll: true })))
watch(open, (now) => {
  if (now) void nextTick(() => ride.value?.focus())
})

const news = ref('')
watch(
  () => [heard.gate, heard.place, step.value, phase.value],
  () => {
    if (step.value === 'door') news.value = 'Sardor darvozangizni topdi. Buyurtma eshik oldida.'
    else if (phase.value === 'cross') news.value = 'Chorraha. Sardor qayoqqa burilsin?'
    else if (phase.value === 'pick') news.value = 'Berk ko‘cha. Qaysi darvoza?'
    else if (step.value === 'ride') news.value = 'Sardor yo‘lga chiqdi.'
    else if (heard.gate)
      news.value = `Sardor eshitdi: ${said(gate.value, heard.place ? place.value : null)}`
  },
)

const missed = computed(() =>
  wrong.value ? `${wrong.value} marta adashdi` : 'bir marta ham adashmadi',
)
</script>

<template>
  <div class="app" :class="step" :data-gate="gate">
    <section class="half customer" aria-label="Mijoz ilovasi">
      <Transition name="page">
        <div :key="step" ref="page" class="page" tabindex="-1">
          <StepGate v-if="step === 'gate'" @say="speak($event, tellGate)" />
          <StepPlace v-else-if="step === 'place'" @say="speak($event, tellPlace)" />
          <StepFood v-else-if="step === 'food'" @say="speak($event, send)" />
          <StepTrack v-else-if="step === 'ride'" />
          <StepDoor v-else />
        </div>
      </Transition>
    </section>

    <section ref="courier" class="half courier" aria-label="Kuryer ilovasi">
      <RideView
        ref="ride"
        v-model:ready="ready"
        v-model:loaded="loaded"
        v-model:failed="failed"
        :inert="!open"
      />
      <GateLeaves :open="open" :painted="heard.gate">
        <template #default="{ twin }">
          <div v-if="step === 'door'" class="heard short">
            <p class="big"><span>Rahmat!</span></p>
            <p class="note">
              Sardor sizni {{ lasted(seconds) }}da topdi, {{ missed }}. Bironta ham qo‘ng‘iroq
              bo‘lmadi.
            </p>
          </div>
          <div v-else-if="!heard.gate" class="heard first short">
            <component :is="twin ? 'p' : 'h1'" class="big">
              Sardor uyingizni faqat so‘zlaringizdan topadi
            </component>
            <p class="note">Xarita ham, qo‘ng‘iroq ham yo‘q. Unga darvozangizni ayting.</p>
          </div>
          <div v-else class="heard">
            <p class="big" :class="{ two: heard.place }">
              <template v-for="w in words" :key="w.key">
                <i v-if="w.key === 'colour'" />
                <span :data-word="w.key">{{ w.text }}</span>
              </template>
            </p>
            <p class="note">
              <template v-if="failed">Yo‘l yuklanmadi. Internetni tekshiring.</template>
              <template v-else-if="step === 'ride'">
                Sardor yo‘lga chiqyapti: {{ loaded }}/5
              </template>
              <template v-else-if="heard.place">Sardor manzilni yodlab oldi</template>
              <template v-else>Sardor shuni eshitdi</template>
            </p>
          </div>
        </template>
      </GateLeaves>
      <button v-if="failed && step === 'ride'" class="retry" type="button" @click="ride?.retry()">
        Qayta yuklash
      </button>
    </section>

    <header
      class="top"
      :class="{
        plate: step === 'food' && shown === 'osh',
        gold: gate === 'tilla' && heard.gate && !open,
      }"
    >
      <a class="logo" href="./"><GateIcon />Tezyurar</a>
      <p>
        Konsept.
        <a href="/work/tezyurar">Loyiha haqida</a>
      </p>
    </header>
    <p class="sr" role="status" aria-live="polite">{{ news }}</p>
  </div>
</template>

<style scoped>
.app {
  position: relative;
  --band: 104px;
}
.page {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
}
.page:focus-visible {
  outline: none;
  box-shadow: none;
}
.page-enter-active,
.page-leave-active {
  transition: transform 0.75s var(--ease);
}
.page-enter-from {
  transform: translateX(100%);
}
.page-leave-to {
  transform: translateX(-34%);
}
.page-enter-active {
  z-index: 2;
}
.courier {
  background: #17235c;
}
.top {
  position: absolute;
  z-index: 20;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px var(--pad);
  pointer-events: none;
}
.top a {
  pointer-events: auto;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.22em;
  font-weight: 850;
  letter-spacing: -0.01em;
  text-decoration: none;
}
.logo svg {
  width: 26px;
  height: 26px;
}
.top p {
  font-size: 0.9em;
  font-weight: 600;
}
.top p a {
  text-underline-offset: 3px;
}
.top.plate .logo {
  color: var(--ink);
}
.heard {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: max(72px, 8.5cqh) 16px 30px;
  text-align: center;
}
.heard .big {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  font-size: min(30cqw, 27cqh);
  line-height: 0.82;
}
.heard .big > span {
  flex: 0 0 100%;
}
.heard .big.two {
  font-size: min(21.6cqw, 17cqh);
}
.heard.first .big {
  display: block;
  font-size: min(17.5cqw, 13cqh);
  line-height: 0.88;
  text-wrap: balance;
}
.note {
  margin-top: auto;
  font-size: clamp(17px, 1.5vw, 21px);
  font-weight: 600;
}
.short .note {
  margin-top: 0.9em;
}
.retry {
  position: absolute;
  z-index: 8;
  bottom: 40px;
  left: 50%;
  padding: 16px 28px;
  background: #fff;
  color: var(--ink);
  font-weight: 750;
  transform: translateX(-50%);
}
@media (min-aspect-ratio: 1/1) {
  .top.gold p {
    color: var(--ink);
  }
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .app {
    --band: 62px;
  }
  .heard {
    padding: 48px 12px 14px;
  }
  .heard.first .big {
    font-size: min(17.5cqw, 17cqh);
  }
}
@media (max-aspect-ratio: 1/1) {
  .app {
    --band: 84px;
  }
  .top {
    padding-block: 12px;
  }
  .top.plate {
    color: var(--ink);
  }
  /* on a phone the gate is a strip: the words stand in lines, not one under another */
  .heard {
    justify-content: center;
    gap: 9px;
    padding: 6px 12px;
  }
  .heard .big {
    gap: 0 0.2em;
    font-size: min(21cqw, 40cqh);
  }
  .heard .big.two {
    font-size: min(12cqw, 31cqh);
  }
  .heard .big > span {
    flex: 0 0 auto;
  }
  .heard .big > i {
    flex: 0 0 100%;
  }
  .heard.first .big {
    font-size: min(12.6cqw, 28cqh);
  }
  .heard .note {
    margin: 0;
    font-size: 16px;
    line-height: 1.2;
    text-wrap: balance;
  }
}
/* a small phone: the way home on the map runs up to the top edge */
@media (max-aspect-ratio: 1/1) and (max-height: 700px) {
  .ride .top p {
    display: none;
  }
}
</style>
