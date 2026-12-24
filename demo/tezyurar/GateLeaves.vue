<script setup lang="ts">
/**
 * The courier's side before and after the ride is a gate that fills it from edge to edge.
 * What is written on it is written across both leaves, so opening the gate parts the words.
 */
defineProps<{ open: boolean; painted: boolean }>()
const petals = Array.from({ length: 24 }, (_, i) => i * 15)
</script>

<template>
  <div class="leaves" :class="{ open, painted }">
    <div
      v-for="side in ['l', 'r']"
      :key="side"
      class="leaf"
      :class="side"
      :aria-hidden="side === 'r'"
    >
      <div class="face">
        <svg class="sun" viewBox="-50 -50 100 100" aria-hidden="true">
          <circle r="49" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.6" />
          <path
            v-for="(a, i) in petals"
            :key="a"
            d="M0 -10C4.600 -22 3.600 -36 0 -46C-3.600 -36 -4.600 -22 0 -10Z"
            :transform="`rotate(${a})`"
            :fill="i % 2 ? '#fff' : '#000'"
            :fill-opacity="i % 2 ? 0.17 : 0.13"
          />
          <path
            v-for="a in petals.filter((_, i) => i % 2)"
            :key="'s' + a"
            d="M0 -5C3.200 -11 2.600 -18 0 -23C-2.600 -18 -3.200 -11 0 -5Z"
            :transform="`rotate(${a + 7.5})`"
            fill="#fff"
            fill-opacity=".2"
          />
          <g class="rings" fill="none" stroke-width="1.5">
            <circle cx="-6.500" cy="2.500" r="3.700" />
            <circle cx="6.500" cy="2.500" r="3.700" />
          </g>
          <g class="knobs">
            <circle cx="-6.5" cy="-1.2" r="1.5" />
            <circle cx="6.5" cy="-1.2" r="1.5" />
          </g>
        </svg>
        <div class="text"><slot :twin="side === 'r'" /></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.leaves {
  position: absolute;
  inset: 0;
  z-index: 5;
  perspective: 1500px;
  container-type: size;
  transition: visibility 0s;
}
.leaves.painted {
  color: var(--on);
}
.rings {
  stroke: #ffd36b;
}
.knobs {
  fill: #ffd36b;
}
.painted .rings {
  stroke: var(--ring, #ffd36b);
}
.painted .knobs {
  fill: var(--ring, #ffd36b);
}
.leaves.open {
  visibility: hidden;
  transition-delay: 1.2s;
}
.leaf {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  overflow: hidden;
  background:
    linear-gradient(var(--gate) 0 0) no-repeat 0 / 0 100%,
    #17235c;
  transition:
    transform 1.15s cubic-bezier(0.55, 0, 0.18, 1),
    background-size 0.8s var(--ease);
}
.painted .leaf {
  background-size:
    100% 100%,
    auto;
}
.leaf::after {
  content: '';
  position: absolute;
  inset: 0;
  border: solid rgb(255 255 255 / 11%);
  border-width: 12px 6px;
  pointer-events: none;
}
.l {
  left: 0;
  transform-origin: 0 50%;
}
.r {
  right: 0;
  box-shadow: inset 2px 0 0 rgb(0 0 0 / 35%);
  transform-origin: 100% 50%;
}
.painted .r {
  transition-delay: 0s, 0.25s;
}
.open .l {
  transform: rotateY(97deg);
}
.open .r {
  transform: rotateY(-97deg);
}
.face {
  position: absolute;
  inset: 0 auto 0 0;
  width: 200%;
}
.r .face {
  inset: 0 0 0 auto;
}
.sun {
  position: absolute;
  bottom: min(5cqh, 40px);
  left: 50%;
  width: min(96cqw, 58cqh);
  transform: translateX(-50%);
}
.text {
  position: absolute;
  inset: 0;
}
@media (max-height: 520px) {
  .rings,
  .knobs {
    display: none;
  }
}
@media (max-aspect-ratio: 1/1) {
  .sun {
    bottom: 50%;
    width: 86cqw;
    transform: translate(-50%, 50%);
  }
  .rings,
  .knobs {
    display: none;
  }
}
</style>
