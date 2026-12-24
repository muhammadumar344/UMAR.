import { ref } from 'vue'
import { belt, now, setNow } from './state.ts'
import { LAST } from './clock.ts'

export const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches

let frame = 0

export const halt = (): void => {
  cancelAnimationFrame(frame)
  isPlaying.value = false
}

/** Calls `step` every frame with the time since the start and since the last frame, until it says stop. */
export const animate = (step: (total: number, delta: number) => boolean): void => {
  cancelAnimationFrame(frame)
  let start = 0
  let last = 0

  const tick = (t: number): void => {
    start ||= t
    const goesOn = step(t - start, last ? Math.min(60, t - last) : 0)
    last = t
    if (goesOn) frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)
}

export const isPlaying = ref(false)

const PIXELS_A_SECOND = 78

export const play = (): void => {
  halt()
  isPlaying.value = true
  animate((_, delta) => {
    setNow(belt.value.t(belt.value.x(now.value) + (PIXELS_A_SECOND * delta) / 1000))
    if (now.value < LAST) return isPlaying.value
    isPlaying.value = false

    return false
  })
}

/** Slides smoothly to a moment. */
export const glideTo = (t: number, ms: number, done?: () => void): void => {
  halt()
  if (isCalm) {
    setNow(t)
    done?.()
    return
  }
  const from = belt.value.x(now.value)

  animate((total) => {
    const k = Math.min(1, total / ms)
    setNow(belt.value.t(from + (belt.value.x(t) - from) * (1 - (1 - k) ** 3)))
    if (k < 1) return true
    done?.()

    return false
  })
}

/** Pulls the shelf by hand; it runs on a little after a quick pull. */
export const createPull = () => {
  let x = 0
  let speed = 0
  let time = 0

  const move = (dx: number): void => {
    setNow(belt.value.t(belt.value.x(now.value) - dx))
  }

  return {
    grab: (at: number): void => {
      halt()
      x = at
      speed = 0
      time = performance.now()
    },
    drag: (at: number): void => {
      const t = performance.now()
      const dx = at - x
      move(dx)
      speed = 0.7 * speed + (0.3 * dx) / Math.max(1, t - time)
      x = at
      time = t
    },
    release: (): void => {
      if (isCalm || performance.now() - time > 80 || Math.abs(speed) < 0.15) return
      animate((_, delta) => {
        move(speed * delta)
        speed *= 0.994 ** delta

        return Math.abs(speed) > 0.02
      })
    },
    move,
  }
}
