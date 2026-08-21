<script setup lang="ts">
/**
 * Pure-CSS stand-in for the WebGL scene (spec 35/52). Shown when WebGL is
 * unavailable, on low-power devices, or when reduced motion is requested — the
 * hero must still look finished without a canvas.
 */
</script>

<template>
  <div class="relative h-full w-full overflow-hidden" aria-hidden="true">
    <!-- Concentric rings standing in for the core -->
    <div class="absolute inset-0 grid place-items-center">
      <div class="hero-orb relative grid place-items-center">
        <span class="absolute h-[19rem] w-[19rem] rounded-full border border-accent/10" />
        <span class="absolute h-[14rem] w-[14rem] rounded-full border border-accent/20" />
        <span class="absolute h-[9rem] w-[9rem] rounded-full border border-accent/30" />
        <span
          class="h-[7rem] w-[7rem] rounded-full bg-gradient-to-br from-accent/45 to-accent-soft/25 blur-xl"
        />
      </div>
    </div>

    <!-- Grid floor -->
    <div
      class="absolute inset-0 opacity-[0.14]"
      style="
        background-image:
          linear-gradient(rgba(255, 255, 255, 0.5) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.5) 1px, transparent 1px);
        background-size: 46px 46px;
        mask-image: radial-gradient(circle at 50% 50%, black, transparent 68%);
      "
    />
  </div>
</template>

<style scoped>
.hero-orb {
  animation: hero-float 9s ease-in-out infinite;
}

@keyframes hero-float {
  0%,
  100% {
    transform: translateY(-6px) scale(1);
  }
  50% {
    transform: translateY(6px) scale(1.02);
  }
}
</style>
