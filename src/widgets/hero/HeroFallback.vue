<script setup lang="ts">
/**
 * The hero visual for anyone not running the 3D scene.
 *
 * Two variants:
 *   - 'planet'  — orbit rings, satellites and a lit core. Used on larger screens
 *                 when WebGL is unavailable.
 *   - 'ambient' — aurora wash and stars only, no planet. Used on phones, where
 *                 the copy should carry the hero on its own.
 *
 * Deliberately CSS-only: no canvas, no JS loop, no `three` download. Everything
 * animated is transform/opacity on a handful of elements, so it stays smooth on
 * cheap hardware.
 */
interface Props {
  variant?: 'planet' | 'ambient'
}

withDefaults(defineProps<Props>(), { variant: 'planet' })
</script>

<template>
  <div class="hero-fallback relative h-full w-full overflow-hidden" aria-hidden="true">
    <!-- Aurora wash -->
    <div class="aurora aurora-a" />
    <div class="aurora aurora-b" />

    <div v-if="variant === 'planet'" class="absolute inset-0 grid place-items-center">
      <div class="orbit-stage relative grid place-items-center">
        <!-- Orbit rings. The tilt makes them read as orbits, not flat circles. -->
        <span class="ring ring-outer" />
        <span class="ring ring-mid" />
        <span class="ring ring-inner" />

        <!-- Core -->
        <span class="core" />
        <span class="core-glow" />

        <!-- Two travelling points, each riding one ring. -->
        <span class="sat sat-a"><i /></span>
        <span class="sat sat-b"><i /></span>
      </div>
    </div>

    <!-- Star specks -->
    <span
      v-for="star in 14"
      :key="star"
      class="star"
      :style="{
        left: `${(star * 37) % 96}%`,
        top: `${(star * 61) % 88}%`,
        animationDelay: `${star * 0.45}s`,
        opacity: 0.25 + ((star * 13) % 40) / 100,
      }"
    />

    <!-- Grid floor, masked to a soft circle -->
    <div v-if="variant === 'planet'" class="grid-floor" />
  </div>
</template>

<style scoped>
.orbit-stage {
  width: min(72vw, 20rem);
  aspect-ratio: 1;
}

/* --- rings ---------------------------------------------------------------- */
.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgb(77 124 254 / 0.22);
  transform: rotateX(64deg);
  animation: ring-spin 26s linear infinite;
}

.ring-outer {
  inset: 0;
}

.ring-mid {
  inset: 14%;
  border-color: rgb(77 124 254 / 0.3);
  animation-duration: 19s;
  animation-direction: reverse;
}

.ring-inner {
  inset: 30%;
  border-color: rgb(124 58 237 / 0.32);
  animation-duration: 14s;
}

/* --- core ----------------------------------------------------------------- */
.core {
  position: absolute;
  width: 34%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 30%, #6f95ff, #1b2a6b 62%, #070b1c);
  box-shadow: inset -6px -10px 22px rgb(0 0 0 / 0.65);
}

.core-glow {
  position: absolute;
  width: 58%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(77 124 254 / 0.4), transparent 68%);
  filter: blur(14px);
  animation: breathe 5.5s ease-in-out infinite;
}

/* --- satellites ----------------------------------------------------------- */
.sat {
  position: absolute;
  display: grid;
  place-items: center;
  border-radius: 50%;
  transform: rotateX(64deg);
  animation: ring-spin 26s linear infinite;
}

.sat i {
  position: absolute;
  top: -3px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #cfe0ff;
  box-shadow: 0 0 10px 2px rgb(120 180 255 / 0.85);
}

.sat-a {
  inset: 0;
}

.sat-b {
  inset: 14%;
  animation-duration: 19s;
  animation-direction: reverse;
}

.sat-b i {
  background: #d9c9ff;
  box-shadow: 0 0 10px 2px rgb(160 130 255 / 0.8);
}

/* --- atmosphere ----------------------------------------------------------- */
.aurora {
  position: absolute;
  border-radius: 50%;
  filter: blur(48px);
}

.aurora-a {
  top: -12%;
  right: -18%;
  width: 62%;
  aspect-ratio: 1;
  background: radial-gradient(circle, rgb(77 124 254 / 0.3), transparent 70%);
  animation: drift-a 14s ease-in-out infinite;
}

.aurora-b {
  bottom: -16%;
  left: -14%;
  width: 55%;
  aspect-ratio: 1;
  background: radial-gradient(circle, rgb(124 58 237 / 0.24), transparent 70%);
  animation: drift-b 18s ease-in-out infinite;
}

.star {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: #ffffff;
  animation: twinkle 4s ease-in-out infinite;
}

.grid-floor {
  position: absolute;
  inset: 0;
  opacity: 0.1;
  background-image:
    linear-gradient(rgb(255 255 255 / 0.5) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 0.5) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: radial-gradient(circle at 50% 50%, black, transparent 66%);
}

/* --- keyframes ------------------------------------------------------------ */
@keyframes ring-spin {
  to {
    transform: rotateX(64deg) rotate(360deg);
  }
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.65;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

@keyframes drift-a {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(-8%, 6%, 0);
  }
}

@keyframes drift-b {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(7%, -5%, 0);
  }
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.2;
    transform: scale(0.8);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.15);
  }
}

/* Reduced motion: keep the composition, drop every animation. */
@media (prefers-reduced-motion: reduce) {
  .ring,
  .sat,
  .core-glow,
  .aurora,
  .star {
    animation: none;
  }
}
</style>
