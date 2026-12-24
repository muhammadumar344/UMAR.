<script setup lang="ts">
import { moonPath, type Phase } from './moon'

defineProps<{ phase: Phase }>()
</script>

<template>
  <svg class="moon" viewBox="-13 -13 26 26" aria-hidden="true">
    <circle class="disc" r="12" />
    <path :d="moonPath(phase, 12)" />
  </svg>
</template>
