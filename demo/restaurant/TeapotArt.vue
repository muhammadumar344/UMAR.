<script setup lang="ts">
/**
 * The teahouse pot with the cotton-boll pattern most Uzbek homes own. The tea it
 * pours takes the page's current strength.
 */
defineProps<{ tea: string }>()

/** Cotton bolls: centre and size. */
const bolls = [
  { x: 372, y: 232, scale: 1 },
  { x: 268, y: 226, scale: 0.74 },
  { x: 474, y: 226, scale: 0.74 },
]
</script>

<template>
  <svg viewBox="0 0 640 520" aria-hidden="true">
    <defs>
      <clipPath id="belly">
        <path
          d="M372 118c98 0 158 56 158 128 0 66-48 112-96 128H310c-48-16-96-62-96-128 0-72 60-128 158-128Z"
        />
      </clipPath>
      <clipPath id="cup"><path d="M40 392h148c0 46-26 78-52 86H92c-26-8-52-40-52-86Z" /></clipPath>
    </defs>

    <!-- Handle -->
    <path
      d="M516 190c50-34 98-6 92 50-6 50-52 86-104 84"
      fill="none"
      stroke="#fcfcf7"
      stroke-width="25"
      stroke-linecap="round"
    />
    <path
      d="M518 192c46-32 86-6 80 46-6 46-46 78-92 78"
      fill="none"
      stroke="#1f3f97"
      stroke-width="4"
    />

    <!-- Spout -->
    <path
      d="M236 292c-44-10-60-52-76-104-6-20-20-32-40-36l10-26c44 4 70 26 84 62 10 26 22 38 44 44Z"
      fill="#fcfcf7"
    />
    <path d="M130 127l-10 25" stroke="#c9972e" stroke-width="6" />
    <path
      d="M150 146c24 14 34 36 44 62 10 24 22 38 40 46"
      fill="none"
      stroke="#1f3f97"
      stroke-width="4"
      stroke-linecap="round"
    />

    <!-- Tea -->
    <path
      class="tea"
      d="M121 146c-14 34-12 120-10 262"
      :stroke="tea"
      stroke-width="11"
      fill="none"
      stroke-linecap="round"
    />

    <!-- Belly -->
    <g clip-path="url(#belly)">
      <rect x="200" y="110" width="350" height="270" fill="#fcfcf7" />
      <rect x="200" y="152" width="350" height="156" fill="#1f3f97" />
      <rect x="200" y="142" width="350" height="4" fill="#c9972e" />
      <rect x="200" y="314" width="350" height="4" fill="#c9972e" />
      <g
        v-for="boll in bolls"
        :key="boll.x"
        :transform="`translate(${boll.x} ${boll.y}) scale(${boll.scale})`"
      >
        <path
          d="M0 62C-16 40-60 44-66 14-70-10-46-22-30-14-34-44-14-60 0-60S34-44 30-14C46-22 70-10 66 14 60 44 16 40 0 62Z"
          fill="#fcfcf7"
        />
        <path
          d="M0 48V-42M0 30C-16 26-40 26-48 8M0 30C16 26 40 26 48 8"
          stroke="#1f3f97"
          stroke-width="4"
          fill="none"
          stroke-linecap="round"
        />
        <circle cx="0" cy="-52" r="4" fill="#c9972e" />
      </g>
      <path
        d="M200 338h350"
        stroke="#1f3f97"
        stroke-width="7"
        stroke-dasharray="1 15"
        stroke-linecap="round"
      />
      <path d="M470 120c50 40 60 180-20 260h110V120Z" fill="#26200f" opacity="0.1" />
    </g>
    <path d="M312 372h120l8 18H304Z" fill="#fcfcf7" />
    <path d="M304 390h136" stroke="#1f3f97" stroke-width="5" />

    <!-- Lid -->
    <path d="M298 126c6-30 38-46 74-46s68 16 74 46c-40 14-108 14-148 0Z" fill="#fcfcf7" />
    <path d="M308 112c14-14 38-20 64-20s50 6 64 20" fill="none" stroke="#1f3f97" stroke-width="9" />
    <path d="M298 126c40 14 108 14 148 0" fill="none" stroke="#c9972e" stroke-width="4" />
    <circle cx="372" cy="68" r="15" fill="#1f3f97" />
    <circle cx="368" cy="63" r="4.500" fill="#fcfcf7" />

    <!-- Cup -->
    <ellipse cx="114" cy="486" rx="74" ry="9" fill="#26200f" opacity="0.14" />
    <g clip-path="url(#cup)">
      <rect x="30" y="380" width="170" height="104" fill="#fcfcf7" />
      <rect x="30" y="412" width="170" height="40" fill="#1f3f97" />
      <path
        d="M38 432h160"
        stroke="#fcfcf7"
        stroke-width="13"
        stroke-dasharray="1 25"
        stroke-linecap="round"
      />
    </g>
    <ellipse cx="114" cy="392" rx="74" ry="13" fill="#fcfcf7" />
    <ellipse class="tea" cx="114" cy="394" rx="65" ry="9" :fill="tea" />
    <path d="M92 478h44l4 10H88Z" fill="#fcfcf7" />
  </svg>
</template>
