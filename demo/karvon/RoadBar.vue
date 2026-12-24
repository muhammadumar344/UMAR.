<script setup lang="ts">
import { computed } from 'vue'
import { kmAt, LENGTH, STOPS } from './road'
import { CAMEL } from './shapes'
import { at } from './state'

const km = computed(() => kmAt(at.value))
const here = computed(() => STOPS[Math.round(at.value) - 1]?.id)
</script>

<template>
  <nav class="road" :class="{ 'is-over': at > 5.24 }" aria-label="Yo‘l bekatlari">
    <ol :style="{ '--done': km / LENGTH }">
      <li v-for="stop in STOPS" :key="stop.id" :style="{ '--part': stop.km / LENGTH }">
        <a :href="`#${stop.id}`" :aria-current="here === stop.id ? 'step' : undefined">{{
          stop.name
        }}</a>
      </li>
      <li class="camel" aria-hidden="true">
        <svg :viewBox="CAMEL.box"><path :d="CAMEL.path" /></svg>
      </li>
    </ol>
    <p>{{ km }} km</p>
  </nav>
</template>
