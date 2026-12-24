import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildShoe, type Layer, type Part } from './shoe'

export interface LabelSpot {
  x: number
  y: number
}

export interface Stage {
  setColor: (part: Part, color: string) => void
  /** 0 is the finished shoe, 1 is fully taken apart. */
  setExplode: (amount: number) => void
  onFrame: (listener: (spots: Record<Layer, LabelSpot>, explode: number) => void) => void
}

const HOME_YAW = -0.62

/** Returns null when the browser cannot give us WebGL. */
export const createStage = (canvas: HTMLCanvasElement, reducedMotion: boolean): Stage | null => {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  } catch {
    return null
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()

  const key = new DirectionalLight('#ffffff', 2.6)
  key.position.set(-2.4, 5.2, 3.6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = key.shadow.camera.bottom = -3
  key.shadow.camera.right = key.shadow.camera.top = 3
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.025
  key.shadow.radius = 5
  const rimLight = new DirectionalLight('#ffffff', 1.1)
  rimLight.position.set(3.5, 2.5, -4)
  scene.add(key, rimLight, new AmbientLight('#ffffff', 0.25))

  const ground = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: 0.3 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  const shoe = buildShoe()
  scene.add(shoe.group)

  const camera = new PerspectiveCamera(28, 1, 0.1, 60)
  const view = { yaw: HOME_YAW, pitch: 0.3 }
  const target = { yaw: HOME_YAW, pitch: 0.3, explode: 0 }
  let explode = 0
  let listener: ((spots: Record<Layer, LabelSpot>, explode: number) => void) | null = null
  let needsFrame = true
  let isVisible = true

  const resize = (): void => {
    const { clientWidth, clientHeight } = canvas
    if (clientWidth === 0 || clientHeight === 0) return
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    needsFrame = true
  }
  new ResizeObserver(resize).observe(canvas)

  const stacked = window.matchMedia('(max-width: 56rem)')
  stacked.addEventListener('change', () => (needsFrame = true))

  const mix = (from: number, to: number): number => from + (to - from) * explode

  /** How far back the camera must stand to fit a box of this size. */
  const distanceFor = (width: number, height: number): number => {
    const half = Math.tan((camera.fov * Math.PI) / 360)
    return Math.max(height / (2 * half), width / (2 * half * camera.aspect))
  }

  const look = new Vector3()
  const placeCamera = (): void => {
    const isStacked = stacked.matches
    const distance = mix(
      isStacked ? distanceFor(3.9, 2.3) : distanceFor(4.6, 3.3),
      isStacked ? distanceFor(5.8, 5) : distanceFor(6, 5.1),
    )
    // On wide screens the paint panel sits on the right, so the shoe moves left.
    look.set(isStacked ? 0 : mix(0.42, 0), mix(isStacked ? 0.55 : 0.58, 1.3), 0)
    const pitch = mix(view.pitch, 0.2)
    camera.position.set(look.x, look.y + Math.sin(pitch) * distance, Math.cos(pitch) * distance)
    camera.lookAt(look)
    camera.updateProjectionMatrix()
  }

  /* ---------- Turning by hand ---------- */

  let drag: { x: number; y: number } | null = null
  canvas.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return
    target.yaw += (event.clientX - drag.x) * 0.009
    // On touch, vertical movement belongs to the page scroll.
    if (event.pointerType === 'mouse') {
      target.pitch = Math.min(1.25, Math.max(0.03, target.pitch + (event.clientY - drag.y) * 0.006))
    }
    drag = { x: event.clientX, y: event.clientY }
    needsFrame = true
  })
  const release = (): void => {
    drag = null
  }
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
  canvas.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -0.3, ArrowRight: 0.3 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    target.yaw += step
    needsFrame = true
  })

  /* ---------- Drawing, only when something moved ---------- */

  const spot = new Vector3()
  const project = (point: Vector3): LabelSpot => {
    spot.copy(point).project(camera)
    return {
      x: ((spot.x + 1) / 2) * canvas.clientWidth,
      y: ((1 - spot.y) / 2) * canvas.clientHeight,
    }
  }

  const ease = (from: number, to: number, rate: number): number =>
    reducedMotion || Math.abs(to - from) < 0.0004 ? to : from + (to - from) * rate

  const frame = (): void => {
    if (!needsFrame || !isVisible) return

    view.yaw = ease(view.yaw, target.yaw, 0.12)
    view.pitch = ease(view.pitch, target.pitch, 0.12)
    explode = ease(explode, target.explode, 0.14)
    needsFrame =
      view.yaw !== target.yaw || view.pitch !== target.pitch || explode !== target.explode

    // Coming apart, the shoe turns back to its best side, the short way round.
    const turns = Math.round((view.yaw - HOME_YAW) / (Math.PI * 2))
    shoe.group.rotation.y = mix(view.yaw, HOME_YAW + turns * Math.PI * 2)
    shoe.setExplode(explode)
    ground.position.y = -0.8 * explode
    placeCamera()
    renderer.render(scene, camera)

    listener?.(
      Object.fromEntries(
        Object.entries(shoe.anchors).map(([name, anchor]) => [name, project(anchor())]),
      ) as Record<Layer, LabelSpot>,
      explode,
    )
  }

  new IntersectionObserver(([entry]) => {
    isVisible = entry?.isIntersecting ?? true
  }).observe(canvas)
  resize()
  renderer.setAnimationLoop(frame)

  return {
    setColor: (part, color) => {
      shoe.setColor(part, color)
      needsFrame = true
    },
    setExplode: (amount) => {
      if (amount === target.explode) return
      target.explode = amount
      needsFrame = true
    },
    onFrame: (next) => {
      listener = next
      needsFrame = true
    },
  }
}
