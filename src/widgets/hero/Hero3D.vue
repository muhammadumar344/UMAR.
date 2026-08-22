<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'
import { isLowPowerDevice } from '@shared/lib/webgl'
import { lerp } from '@shared/lib/format'

/**
 * The "digital core" (spec 11): a slowly rotating wireframe icosahedron with an
 * inner glow and a drifting particle field. Reacts subtly to pointer and scroll.
 *
 * This component is only ever mounted behind an async boundary and a WebGL
 * capability check, so `three` stays out of the initial bundle (spec 38).
 *
 * Performance rules enforced here (spec 35/38):
 *   - render loop pauses when off-screen or when the tab is hidden
 *   - device pixel ratio capped
 *   - particle count scales down on low-power devices
 *   - every geometry/material/renderer is disposed on unmount
 */
const canvasHost = ref<HTMLElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let frameId = 0
let isVisible = true

const disposables: { dispose: () => void }[] = []
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null

// Pointer target vs. current, interpolated each frame for a lagged follow.
const pointer = { x: 0, y: 0 }
const current = { x: 0, y: 0 }
let scrollOffset = 0

const handlePointerMove = (event: PointerEvent): void => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1
}

const handleScroll = (): void => {
  scrollOffset = window.scrollY
}

const handleVisibility = (): void => {
  isVisible = !document.hidden
}

onMounted(() => {
  const host = canvasHost.value
  if (!host) return

  const lowPower = isLowPowerDevice()
  const width = host.clientWidth
  const height = host.clientHeight

  scene = new THREE.Scene()

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
  camera.position.set(0, 0, 6.5)

  renderer = new THREE.WebGLRenderer({
    antialias: !lowPower,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setSize(width, height)
  // Capped well below the display's true ratio: on a 2x screen this halves the
  // number of shaded pixels for a difference nobody notices on a dark scene.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.5))
  host.appendChild(renderer.domElement)

  const group = new THREE.Group()
  scene.add(group)

  // --- Core: wireframe shell -------------------------------------------------
  const coreGeometry = new THREE.IcosahedronGeometry(1.85, 1)
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x4d7cfe,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  })
  const core = new THREE.Mesh(coreGeometry, coreMaterial)
  group.add(core)
  disposables.push(coreGeometry, coreMaterial)

  // --- Core: inner solid with a soft rim --------------------------------------
  const innerGeometry = new THREE.IcosahedronGeometry(1.32, 3)
  const innerMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.28,
    metalness: 0.9,
    emissive: new THREE.Color(0x1a2a6b),
    emissiveIntensity: 0.5,
  })
  const inner = new THREE.Mesh(innerGeometry, innerMaterial)
  group.add(inner)
  disposables.push(innerGeometry, innerMaterial)

  // --- Orbiting ring ----------------------------------------------------------
  const ringGeometry = new THREE.TorusGeometry(2.75, 0.008, 8, 128)
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x7c3aed,
    transparent: true,
    opacity: 0.5,
  })
  const ring = new THREE.Mesh(ringGeometry, ringMaterial)
  ring.rotation.x = Math.PI / 2.6
  group.add(ring)
  disposables.push(ringGeometry, ringMaterial)

  // --- Star field --------------------------------------------------------------
  // Generated in a unit shell and scaled at runtime to cover the full hero, so
  // the stars orbit across the whole section rather than only around the planet.
  const particleCount = lowPower ? 280 : 620
  const positions = new Float32Array(particleCount * 3)

  for (let i = 0; i < particleCount; i += 1) {
    const radius = 1 + Math.random() * 1.4
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(Math.random() * 2 - 1)

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
    positions[i * 3 + 2] = radius * Math.cos(phi)
  }

  const particleGeometry = new THREE.BufferGeometry()
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const particleMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.02,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
  })

  const particles = new THREE.Points(particleGeometry, particleMaterial)
  scene.add(particles)
  disposables.push(particleGeometry, particleMaterial)

  // --- Lighting ---------------------------------------------------------------
  const keyLight = new THREE.PointLight(0x4d7cfe, 32, 24)
  keyLight.position.set(3, 3, 4)
  scene.add(keyLight)

  const rimLight = new THREE.PointLight(0x7c3aed, 18, 24)
  rimLight.position.set(-4, -2, 2)
  scene.add(rimLight)

  scene.add(new THREE.AmbientLight(0xffffff, 0.35))

  /**
   * Places the planet and sizes the star field for the current viewport.
   *
   * The canvas is full-bleed across the hero, so on wide screens the planet is
   * pushed to the right to sit clear of the headline; on narrow screens the copy
   * sits below it, so it stays centred. The stars are scaled uniformly (never
   * non-uniformly, which would shear them as they rotate) to a radius that
   * covers whichever viewport dimension is larger.
   */
  const layoutScene = (): void => {
    if (!camera) return

    const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    const halfWidth = halfHeight * camera.aspect
    const isWide = camera.aspect > 1

    group.position.x = isWide ? halfWidth * 0.5 : 0
    group.position.y = isWide ? 0 : halfHeight * 0.18

    // A little larger than the viewport so the field never shows an edge.
    particles.scale.setScalar(Math.max(halfWidth, halfHeight) / 1.75)
  }

  layoutScene()

  // --- Render loop ------------------------------------------------------------
  // THREE.Clock is deprecated in favour of Timer, which also pauses with the page.
  const timer = new THREE.Timer()

  const render = (): void => {
    frameId = window.requestAnimationFrame(render)

    if (!isVisible || !renderer || !scene || !camera) return

    timer.update()
    const elapsed = timer.getElapsed()

    group.rotation.y = elapsed * 0.12
    group.rotation.x = Math.sin(elapsed * 0.22) * 0.14
    ring.rotation.z = elapsed * 0.2
    particles.rotation.y = elapsed * 0.02

    // Lagged pointer follow — the scene leans toward the cursor.
    current.x = lerp(current.x, pointer.x, 0.045)
    current.y = lerp(current.y, pointer.y, 0.045)

    camera.position.x = current.x * 0.55
    camera.position.y = -current.y * 0.4 - scrollOffset * 0.0016
    camera.lookAt(0, 0, 0)

    renderer.render(scene, camera)
  }

  render()

  // --- Observers --------------------------------------------------------------
  resizeObserver = new ResizeObserver(([entry]) => {
    if (!entry || !renderer || !camera) return

    const { width: nextWidth, height: nextHeight } = entry.contentRect
    if (nextWidth === 0 || nextHeight === 0) return

    camera.aspect = nextWidth / nextHeight
    camera.updateProjectionMatrix()
    renderer.setSize(nextWidth, nextHeight)
    layoutScene()
  })
  resizeObserver.observe(host)

  // Stop rendering entirely once the hero scrolls out of view (spec 38).
  intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry?.isIntersecting ?? false
    },
    { threshold: 0 },
  )
  intersectionObserver.observe(host)

  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('scroll', handleScroll, { passive: true })
  document.addEventListener('visibilitychange', handleVisibility)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(frameId)
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('visibilitychange', handleVisibility)

  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()

  for (const item of disposables) item.dispose()
  disposables.length = 0

  renderer?.domElement.remove()
  renderer?.dispose()

  renderer = null
  scene = null
  camera = null
})
</script>

<template>
  <div ref="canvasHost" class="h-full w-full" aria-hidden="true" />
</template>
