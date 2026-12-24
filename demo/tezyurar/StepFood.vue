<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { change, count, dishes, type DishId, listed, MOST, sum, total } from './order.ts'
import SayPanel from './SayPanel.vue'
import { cart, isCalm, shown } from './state.ts'

defineEmits<{ say: [from: HTMLElement] }>()

const pictures = import.meta.glob<string>('./img/dish-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const row = useTemplateRef<HTMLElement>('row')

const show = (id: DishId): void => {
  const i = dishes.findIndex((d) => d.id === id)
  const box = row.value
  box?.scrollTo({ left: i * box.clientWidth, behavior: isCalm ? 'auto' : 'smooth' })
}
const seen = (): void => {
  const box = row.value
  if (!box) return
  shown.value = dishes[Math.round(box.scrollLeft / box.clientWidth)]?.id ?? 'osh'
}
const add = (id: DishId, by: number): void => {
  cart.value = change(cart.value, id, by)
}

// the row keeps showing the same dish when the window changes its size
let watcher: ResizeObserver | undefined
onMounted(() => {
  watcher = new ResizeObserver(() => {
    const box = row.value
    const i = dishes.findIndex((d) => d.id === shown.value)
    if (box) box.scrollLeft = i * box.clientWidth
  })
  if (row.value) watcher.observe(row.value)
})
onBeforeUnmount(() => watcher?.disconnect())

const words = computed(() => [
  { key: 'send', text: count(cart.value) ? 'Buyurtma berish' : 'Avval taom tanlang' },
])
</script>

<template>
  <div ref="row" class="scene row" @scroll.passive="seen">
    <article v-for="d in dishes" :key="d.id" class="dish" :class="d.id" :inert="shown !== d.id">
      <h2 class="big">{{ d.name }}</h2>
      <img :src="pictures[`./img/dish-${d.id}.webp`]" :alt="d.name" draggable="false" />
      <div class="line">
        <p>
          <strong>{{ sum(d.price) }} so‘m</strong>
          <span class="about">{{ d.note }}</span>
        </p>
        <div class="count">
          <button
            type="button"
            :aria-label="`${d.name}: bitta kamaytirish`"
            :disabled="!cart[d.id]"
            @click="add(d.id, -1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
          </button>
          <output class="big" :aria-label="`${d.name}: ${cart[d.id]} ta`">{{ cart[d.id] }}</output>
          <button
            type="button"
            :aria-label="`${d.name}: bitta qo‘shish`"
            :disabled="cart[d.id] >= MOST"
            @click="add(d.id, 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
          </button>
        </div>
      </div>
    </article>
  </div>
  <SayPanel
    :small="count(cart) ? `Sardor olib keladi: ${listed(cart)}` : 'Savat hali bo‘sh'"
    :words="words"
    :side="count(cart) ? `${sum(total(cart))} so‘m` : ''"
    :off="!count(cart)"
    @say="$emit('say', $event)"
  >
    <nav class="menu" aria-label="Taomlar">
      <button
        v-for="d in dishes"
        :key="d.id"
        type="button"
        :aria-current="shown === d.id"
        @click="show(d.id)"
      >
        {{ d.name }}<span v-if="cart[d.id]" class="many">{{ cart[d.id] }}</span>
      </button>
    </nav>
  </SayPanel>
</template>

<style scoped>
.row {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.row::-webkit-scrollbar {
  display: none;
}
.dish {
  position: relative;
  flex: 0 0 100%;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  overflow: hidden;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  container-type: size;
}
.osh {
  --fit: 56cqw;
  background: var(--tilla);
  color: var(--ink);
}
.shashlik {
  --fit: 27cqw;
  background: var(--yashil);
}
.somsa {
  --fit: 34cqw;
  background: var(--anor);
}
.choy {
  --fit: 26.5cqw;
  background: var(--kok);
}
.dish h2 {
  position: absolute;
  top: max(66px, 7.5cqh);
  left: 0;
  width: 100%;
  font-size: min(var(--fit), 62cqh);
  line-height: 0.74;
  text-align: center;
  white-space: nowrap;
}
.dish img {
  position: relative;
  grid-row: 1;
  align-self: end;
  justify-self: center;
  width: min(98cqw, 104cqh);
  max-width: none;
  margin-bottom: min(-2cqh, -10px);
  user-select: none;
}
.line {
  position: relative;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 18px;
  padding: 0 var(--pad) 22px;
}
.line p {
  max-width: 17em;
  line-height: 1.25;
}
.line strong {
  display: block;
  font-size: 1.4em;
  font-weight: 800;
}
.count {
  display: flex;
  align-items: center;
  flex: none;
}
.count button {
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  background: #fff;
  color: var(--ink);
  transition: background-color 0.2s;
}
.count button:hover:not(:disabled) {
  background: #dfe6ff;
}
.count button:active:not(:disabled) svg {
  transform: scale(0.8);
}
.count button:disabled {
  background: rgb(255 255 255 / 45%);
  cursor: default;
}
.count svg {
  width: 30px;
  fill: none;
  stroke: currentColor;
  stroke-width: 3.4;
  stroke-linecap: square;
  transition: transform 0.12s;
}
.count output {
  min-width: 70px;
  font-size: 66px;
  line-height: 0.8;
  text-align: center;
}
.menu {
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: space-between;
  padding: 0 calc(var(--pad) - 12px);
}
.menu button {
  padding: 17px 12px;
  color: #c9d1f5;
  font-weight: 650;
}
.menu button:hover {
  color: #fff;
}
.menu button[aria-current='true'] {
  background: #fff;
  color: var(--ink);
}
.many {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  margin-left: 7px;
  background: var(--gate);
  color: var(--on);
  font-size: 0.83em;
  font-weight: 800;
}
@media (min-aspect-ratio: 1/1) and (max-height: 520px) {
  .dish h2 {
    top: 42px;
    font-size: min(var(--fit), 48cqh);
  }
  .dish img {
    width: 108cqh;
    margin-bottom: -8cqh;
  }
  .line {
    padding-bottom: 10px;
  }
  .about {
    display: none;
  }
  .count button {
    width: 46px;
    height: 46px;
  }
  .menu button {
    padding: 7px 10px;
    font-size: 17px;
    white-space: nowrap;
  }
}
@media (max-aspect-ratio: 1/1) {
  .dish {
    --wide: min(var(--full), (100cqh - 162px - var(--fit) * 0.5) / var(--high));
  }
  /* full: width of the picture; rim, high: where the food starts in it and how tall it is */
  .osh {
    --fit: min(62cqw, 42cqh);
    --full: 138cqw;
    --rim: 0.28;
    --high: 0.48;
  }
  .shashlik {
    --fit: 32cqw;
    --full: 116cqw;
    --rim: 0.191;
    --high: 0.47;
  }
  .somsa {
    --fit: min(46cqw, 42cqh);
    --full: 116cqw;
    --rim: 0.207;
    --high: 0.465;
  }
  .choy {
    --fit: 31cqw;
    --full: 112cqw;
    --rim: 0.166;
    --high: 0.545;
  }
  /* the plate stands right before the name, whose lower half it hides */
  .dish img {
    position: absolute;
    top: calc(66px + var(--fit) * 0.48 - var(--wide) * var(--rim));
    left: calc((100cqw - var(--wide)) / 2);
    width: var(--wide);
  }
  .line {
    gap: 12px;
    padding-bottom: 14px;
  }
  .line strong {
    font-size: 23px;
  }
  .count button {
    width: 54px;
    height: 54px;
  }
  .count output {
    min-width: 50px;
    font-size: 52px;
  }
  .menu {
    padding: 0;
  }
  .menu button {
    position: relative;
    padding: 13px 11px;
    font-size: 17px;
    white-space: nowrap;
  }
  .many {
    position: absolute;
    top: 2px;
    right: -1px;
    min-width: 18px;
    height: 18px;
    margin: 0;
    font-size: 14px;
  }
}
</style>
