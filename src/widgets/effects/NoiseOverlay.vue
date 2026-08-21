<script setup lang="ts">
/**
 * Fixed grain layer (spec 33). An inline SVG turbulence filter — no image
 * request, a few hundred bytes, and it keeps large dark areas from banding.
 */
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 z-[80] opacity-[0.035] mix-blend-overlay"
    aria-hidden="true"
    style="
      background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E&quot;);
    "
  />
</template>
