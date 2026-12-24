import {
  BufferGeometry,
  CustomBlending,
  DataTexture,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  Points,
  RepeatWrapping,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  type IUniform,
} from 'three'
import camelLoad from '../data/camel-load.bin?url'
import camelRider from '../data/camel-rider.bin?url'
import guide from '../data/guide.bin?url'
import { loadCloud, looseSand, ROW, type Cloud } from './cloud'
import { css, lightFor, linear, mixRgb, rgb, type Rgb } from './colour'
import { makeDunes } from './dunes'
import {
  groundGeometry,
  moonGeometry,
  numbered,
  shadeTexture,
  starGeometry,
  texture,
} from './geometry'
import { GRAINS, PLACES, SHAPES, type Place, type ShapeName, type View } from './places'
import * as glsl from './shaders'

export interface Frame {
  /** Position on the journey: 0 is the first place, 1 the second and so on. */
  at: number
  /** Sky colours and the height of the horizon, as a share of the screen. */
  top: string
  low: string
  horizon: number
}

export interface Options {
  /** Where on the journey the page is when the scene appears. */
  start: number
  /** No wind and no walking, for people who asked their computer for less motion. */
  isStill: boolean
  onFrame: (frame: Frame) => void
}

export interface World {
  go: (at: number) => void
  setMoon: (angle: number, light: number) => void
  setActive: (isActive: boolean) => void
  destroy: () => void
}

interface Loaded {
  cloud: Cloud
  places: DataTexture
  looks: DataTexture
  shade: DataTexture
  since: number
}

type Uniforms = Record<string, IUniform>

const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
const RAD = Math.PI / 180

/** Metres of road that pass under the camera between two places. */
const LEG = 150
const LOOP = 104
/** After a jump over several places only the last stretch of the way is shown. */
const REACH = 1.2

export const createWorld = (
  canvas: HTMLCanvasElement,
  { start, isStill, onFrame }: Options,
): World => {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0, 0)
  const isSmall = Math.min(screen.width, screen.height) < 700
  const size = isSmall ? 1 : 0
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.5, 1600)

  // ---------------------------------------------------------------- shared by the shaders
  const dunes = makeDunes()
  const duneMap = new DataTexture(dunes.data, dunes.size, dunes.size, RGBAFormat, UnsignedByteType)
  duneMap.wrapS = duneMap.wrapT = RepeatWrapping
  duneMap.magFilter = LinearFilter
  duneMap.minFilter = LinearMipmapLinearFilter
  duneMap.generateMipmaps = true
  duneMap.anisotropy = 4
  duneMap.needsUpdate = true
  const white = shadeTexture(new Uint8Array([255, 255]), 1)
  const empty = texture(new Uint16Array(4), 1, 1)
  const emptyLook = texture(new Uint8Array(4), 1, 1)

  const v3 = (): IUniform<Vector3> => ({ value: new Vector3() })
  const v4 = (): IUniform<Vector4> => ({ value: new Vector4() })
  const num = (value = 0): IUniform<number> => ({ value })
  const u = {
    uDunes: { value: duneMap },
    uGround: v4(),
    uHaze: v3(),
    uHazeRange: { value: new Vector2() },
    uEye: v3(),
    uTime: num(),
    uMix: num(),
    uGlow: v4(),
    uKeyA: v3(),
    uKeyB: v3(),
    uSkyA: v3(),
    uSkyB: v3(),
    uSunA: v3(),
    uSunB: v3(),
    uPush: v3(),
    uAspect: num(1),
    uPixels: num(1),
    uMotion: num(isStill ? 0 : 1),
    uSand: v3(),
    uNight: num(),
    uMoon: v4(),
    uSharp: num(1),
  }

  const material = (
    vertexShader: string,
    fragmentShader: string,
    uniforms: Uniforms,
    more: Partial<ShaderMaterial> = {},
  ): ShaderMaterial =>
    new ShaderMaterial({ glslVersion: GLSL3, vertexShader, fragmentShader, uniforms, ...more })

  // ---------------------------------------------------------------- sand
  const sandUniforms = {
    ...u,
    uShadeA: { value: white },
    uShadeB: { value: white },
    uHalf: v4(),
    uLake: num(),
    uLakeColour: v3(),
  }
  const ground = new Mesh(
    groundGeometry(isSmall ? 130 : 200, isSmall ? 180 : 288),
    material(glsl.groundVertex, glsl.groundFragment, sandUniforms),
  )

  // ---------------------------------------------------------------- monuments
  const total = GRAINS[size]
  const grainUniforms = {
    ...u,
    uPlaceA: { value: empty },
    uPlaceB: { value: empty },
    uLookA: { value: emptyLook },
    uLookB: { value: emptyLook },
    uBoxA: v4(),
    uBoxB: v4(),
    uSize: v4(),
    uKind: v4(),
    uCount: num(total),
    uRise: num(),
    uStride: num(1),
    uLoose: { value: false },
  }
  const grains = new Points(
    numbered(new BufferGeometry(), total),
    material(glsl.grainsVertex, glsl.grainsFragment, grainUniforms),
  )
  const looseGrains = new Points(
    numbered(new BufferGeometry(), isStill ? 0 : Math.floor(total / 71) - 1),
    material(glsl.grainsVertex, glsl.grainsFragment, { ...grainUniforms, uLoose: { value: true } }),
  )
  grains.visible = looseGrains.visible = false

  // ---------------------------------------------------------------- caravan
  const walk = {
    uWalk: num(),
    uLoop: num(LOOP),
    uShow: num(),
    uStroll: num(isStill ? 0 : 1),
    uTrack: v4(),
    uKey: v3(),
    uSky: v3(),
    uSun: v3(),
  }
  const addBeing = async (url: string, gap: number, spots: number[]): Promise<void> => {
    const cloud = await loadCloud(url)
    if (isGone) return
    const geometry = numbered(new InstancedBufferGeometry(), cloud.count)
    geometry.instanceCount = spots.length
    const line = spots.flatMap((n) => [
      n * 8 + Math.sin(n * 2.7) * 0.7,
      Math.sin(n * 4.1) * 0.7,
      n * 2.1,
      (n * 0.382) % 1,
    ])
    geometry.setAttribute('aSpot', new InstancedBufferAttribute(new Float32Array(line), 4))
    const own = {
      ...u,
      ...walk,
      uPlace: { value: texture(cloud.places, ROW, cloud.places.length / 4 / ROW) },
      uLook: { value: texture(cloud.looks, ROW, cloud.looks.length / 4 / ROW) },
      uBox: { value: new Vector4(...cloud.box) },
      uGrain: { value: new Vector2(gap * 1.5, 1) },
    }
    for (const isShadow of [true, false]) {
      const look = material(glsl.caravanVertex, glsl.grainsFragment, {
        ...own,
        uFlat: num(isShadow ? 1 : 0),
      })
      const being = new Points(geometry, look)
      being.frustumCulled = false
      being.renderOrder = isShadow ? 1 : 2
      caravan.push(being)
      scene.add(being)
    }
  }
  const caravan: Points[] = []

  // ---------------------------------------------------------------- night
  const moonGrains = isSmall ? 9000 : 13000
  const disc = {
    uSpot: { value: new Vector2() },
    uReach: { value: new Vector2(1, 1) },
  }
  const stars = new Points(
    starGeometry(isSmall ? 3000 : 5600),
    material(
      glsl.starsVertex,
      glsl.starsFragment,
      { ...u, ...disc, uMoonlight: num(), uQuiet: { value: new Vector2() } },
      {
        transparent: true,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneFactor,
      },
    ),
  )
  const moonUniforms = {
    ...u,
    ...disc,
    uCentre: v3(),
    uLit: v3(),
    uWide: num(),
    uGrain: num(1.36 * Math.sqrt(6.66 / moonGrains)),
    uRise: num(),
  }
  const moon = new Points(
    moonGeometry(moonGrains),
    material(glsl.moonVertex, glsl.moonFragment, moonUniforms, {
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    }),
  )
  const starUniforms = stars.material.uniforms

  for (const [index, item] of [ground, grains, stars, moon, looseGrains].entries()) {
    item.frustumCulled = false
    item.renderOrder = [0, 3, 4, 5, 3][index] ?? 0
    scene.add(item)
  }

  // ---------------------------------------------------------------- loading
  const loaded = new Map<ShapeName, Loaded>()
  const asked = new Set<ShapeName>()
  let isTall = false
  let isGone = false
  let started = 0
  const shapeAt = (index: number): ShapeName => {
    const place = PLACES[index] ?? PLACES[0]!
    return (isTall ? place.tall.shape : undefined) ?? place.shape
  }
  const need = async (name: ShapeName): Promise<void> => {
    if (asked.has(name)) return
    asked.add(name)
    const { files } = SHAPES[name]
    try {
      const cloud = files ? await loadCloud(files[size]) : looseSand(total)
      if (isGone) return
      loaded.set(name, {
        cloud,
        places: texture(cloud.places, ROW, cloud.places.length / 4 / ROW),
        looks: texture(cloud.looks, ROW, cloud.looks.length / 4 / ROW),
        shade: cloud.shade ? shadeTexture(cloud.shade.data, cloud.shade.size) : white,
        since: performance.now(),
      })
      started ||= performance.now()
      wake()
    } catch (error) {
      asked.delete(name)
      console.warn('Karvon: grains did not load', error)
    }
  }
  /** Loads what is on the screen first, then the next places, one after another. */
  const loadAll = async (): Promise<void> => {
    await need(shapeAt(Math.round(at)))
    void addBeing(camelRider, 0.023, [1, 3, 5, 8, 10]).then(wake, noCamels)
    void addBeing(camelLoad, 0.025, [2, 4, 7, 9, 11, 12]).then(wake, noCamels)
    void addBeing(guide, 0.018, [0, 6]).then(wake, noCamels)
    const order = PLACES.map((_, index) => index).sort(
      (a, b) => Math.abs(a - at) - Math.abs(b - at),
    )
    for (const index of order) await need(shapeAt(index))
  }
  const noCamels = (error: unknown): void => console.warn('Karvon: camels did not load', error)

  // ---------------------------------------------------------------- state
  let at = start
  let goal = start
  let isActive = true
  let width = 1
  let height = 1
  let ratio = 1
  let walked = 0
  let push = 0
  let moonAngle = 40
  let moonLight = 0.1
  let shownAngle = 40
  let shownLight = 0.1
  let clock = 0
  let last = 0
  let request = 0

  const resize = (): void => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    isTall = width / height < 0.86
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    u.uAspect.value = camera.aspect
    void need(shapeAt(Math.round(at)))
    wake()
  }

  const viewOf = (place: Place): View => {
    if (!isTall) return place.view
    const view = { ...place.view, ...place.tall }
    // on short phones the monuments make room for the text below them
    if (place !== PLACES[0]) view.horizon -= 0.045 * smooth(0.5, 0.68, camera.aspect)
    return view
  }
  const stand = (index: number, eye: Vector3, target: Vector3): View => {
    const view = viewOf(PLACES[index] ?? PLACES[0]!)
    const along = clamp(at - index + 0.5)
    const half = Math.tan((view.fov / 2) * RAD)
    const far = Math.max(view.span / (2 * half * camera.aspect), view.rise / (2 * half))
    const turn = (lerp(view.turn[0], view.turn[1], along) + lean.x * 2.2) * RAD
    const height = lerp(view.eyes[0], view.eyes[1], along) * (1 + lean.y * 0.1)
    target.set(view.centre[0], height, view.centre[1])
    eye.set(target.x + Math.sin(turn) * far, height, target.z + Math.cos(turn) * far)
    return view
  }

  const [eyeA, eyeB, targetA, targetB, scratch] = Array.from(
    { length: 5 },
    () => new Vector3(),
  ) as [Vector3, Vector3, Vector3, Vector3, Vector3]
  const lean = new Vector2()
  const leanGoal = new Vector2()

  const readiness = (index: number): number => {
    const item = loaded.get(shapeAt(index))
    if (!item) return 0
    return isStill ? 1 : clamp((performance.now() - item.since) / 1400)
  }

  const bind = (side: 'A' | 'B', index: number, mix: number): void => {
    const place = PLACES[index]
    const name = shapeAt(index)
    const item = loaded.get(name)
    if (!place || !item) return
    const shape = SHAPES[name]
    const isB = side === 'B'
    grainUniforms[isB ? 'uPlaceB' : 'uPlaceA'].value = item.places
    grainUniforms[isB ? 'uLookB' : 'uLookA'].value = item.looks
    grainUniforms[isB ? 'uBoxB' : 'uBoxA'].value.set(...item.cloud.box)
    const gap = shape.gap[size] * 1.72 * (grainUniforms.uStride.value === 2 ? 1.35 : 1)
    if (isB)
      grainUniforms.uSize.value.set(
        grainUniforms.uSize.value.x,
        grainUniforms.uSize.value.y,
        gap,
        shape.from,
      )
    else
      grainUniforms.uSize.value.set(
        gap,
        shape.from,
        grainUniforms.uSize.value.z,
        grainUniforms.uSize.value.w,
      )
    const loose = shape.files ? 0 : 1
    if (isB)
      grainUniforms.uKind.value.set(
        grainUniforms.uKind.value.x,
        item.cloud.keyScale,
        grainUniforms.uKind.value.z,
        loose,
      )
    else
      grainUniforms.uKind.value.set(
        item.cloud.keyScale,
        grainUniforms.uKind.value.y,
        loose,
        grainUniforms.uKind.value.w,
      )
    sandUniforms[isB ? 'uShadeB' : 'uShadeA'].value = item.shade
    const half = item.cloud.shade?.half ?? 1
    const has = item.cloud.shade ? 1 - smooth(0, 0.6, isB ? 1 - mix : mix) : 0
    const h = sandUniforms.uHalf.value
    if (isB) h.set(h.x, half, h.z, has)
    else h.set(half, h.y, has, h.w)
  }

  const setLight = (side: 'A' | 'B', place: Place): void => {
    const extra = place.night ? 0.75 + shownLight * 1.5 : 1
    u[side === 'A' ? 'uKeyA' : 'uKeyB'].value.set(...place.key)
    u[side === 'A' ? 'uSkyA' : 'uSkyB'].value.set(...place.ambient).multiplyScalar(extra)
    u[side === 'A' ? 'uSunA' : 'uSunB'].value.set(...place.sun).normalize()
  }

  const update = (step: number): void => {
    clock += isStill ? 0 : step
    at = isStill ? goal : at + (goal - at) * (1 - Math.exp(-step * 5))
    if (Math.abs(goal - at) < 0.0004) at = goal
    lean.lerp(leanGoal, 1 - Math.exp(-step * 3))
    push *= Math.exp(-step * 2.4)
    shownAngle +=
      (((((moonAngle - shownAngle) % 360) + 540) % 360) - 180) *
      (isStill ? 1 : 1 - Math.exp(-step * 3.4))
    shownLight += (moonLight - shownLight) * (isStill ? 1 : 1 - Math.exp(-step * 3.4))

    const last = PLACES.length - 1
    const from = clamp(Math.floor(at), 0, last)
    const to = Math.min(from + 1, last)
    const t = smooth(0.27, 0.73, at - from)
    const [a, b] = [PLACES[from]!, PLACES[to]!]
    const between = (get: (place: Place) => number): number => lerp(get(a), get(b), t)

    // which two shapes the grains are flying between
    let pair: [number, number, number] = [from, to, Math.min(t, readiness(to))]
    if (readiness(from) < 1 && from > 0 && loaded.has(shapeAt(from - 1)))
      pair = [from - 1, from, readiness(from)]
    grains.visible = looseGrains.visible = loaded.has(shapeAt(pair[0]))
    bind('A', pair[0], pair[2])
    bind('B', loaded.has(shapeAt(pair[1])) ? pair[1] : pair[0], pair[2])
    u.uMix.value = pair[2]
    setLight('A', PLACES[pair[0]]!)
    setLight('B', PLACES[pair[1]]!)
    const [pa, pb] = [PLACES[pair[0]]!, PLACES[pair[1]]!]
    u.uGlow.value.set(pa.fire, pb.fire, pa.paving, pb.paving)
    grainUniforms.uRise.value = isStill
      ? 1
      : started
        ? clamp((performance.now() - started) / 2600)
        : 0

    // camera
    const [va, vb] = [stand(from, eyeA, targetA), stand(to, eyeB, targetB)]
    const fov = lerp(va.fov, vb.fov, t)
    const horizon = lerp(va.horizon, vb.horizon, t)
    eyeA.lerp(eyeB, t)
    targetA.lerp(targetB, t)
    eyeA.y += Math.sin(t * Math.PI) * 5
    const travel = (from + t) * LEG
    const [rise, start, full] = [0, 1, 2].map((k) => between((p) => p.dunes[k] ?? 0)) as Rgb
    const calm = smooth(start, full, Math.hypot(eyeA.x, eyeA.z * 1.2))
    eyeA.y = Math.max(eyeA.y, dunes.heightAt(eyeA.x + travel, eyeA.z) * rise * calm + 2.4)
    camera.position.copy(eyeA)
    camera.lookAt(targetA.x, eyeA.y, targetA.z)
    camera.fov = fov
    camera.setViewOffset(
      width,
      height,
      -width * lerp(va.shift, vb.shift, t),
      height * (0.5 - horizon),
      width,
      height,
    )
    camera.updateMatrixWorld()
    u.uEye.value.copy(eyeA)
    u.uGround.value.set(rise, start, full, travel)
    u.uPixels.value = (height * ratio) / (2 * Math.tan((fov / 2) * RAD))
    u.uTime.value = clock
    u.uSharp.value = ratio * Math.min(1.25, 0.6 + height / 1500)
    u.uPush.value.z = push

    // sky, haze and sand
    const top = mixRgb(rgb(a.sky[0]), rgb(b.sky[0]), t)
    const low = mixRgb(rgb(a.sky[1]), rgb(b.sky[1]), t)
    u.uHaze.value.set(...lightFor(low))
    u.uHazeRange.value.set(
      between((p) => p.haze[0]),
      between((p) => p.haze[1]),
    )
    u.uSand.value.set(...linear(mixRgb(rgb(a.sand), rgb(b.sand), t)))
    sandUniforms.uLake.value = between((p) => p.lake)
    sandUniforms.uLakeColour.value.set(...linear(mixRgb(top, low, 0.55)))

    // caravan
    const show =
      between((p) => p.caravan) *
      (isStill ? 1 : started ? clamp((performance.now() - started) / 1800) : 0)
    const walks = at < 2 ? 0 : 4
    walked += isStill ? 0 : step * 1.25
    walk.uWalk.value = walked
    walk.uShow.value = show
    if (walks) walk.uTrack.value.set(0, 9, 17, 0.8)
    else walk.uTrack.value.set(16.5, 3.5, 24, 0)
    const home = PLACES[walks]!
    walk.uKey.value.set(...home.key)
    walk.uSky.value.set(...home.ambient)
    walk.uSun.value.set(...home.sun).normalize()
    for (const being of caravan) being.visible = show > 0

    // stars and the moon
    const dark = between((p) => p.night)
    u.uNight.value = dark
    stars.visible = moon.visible = dark > 0.02
    if (stars.visible) {
      starUniforms['uMoonlight']!.value = shownLight * 0.9
      const isLast = smooth(4.6, 5.8, at)
      const [x, y, size] = isTall
        ? [
            lerp(0.79, 0, isLast),
            lerp(0.42, 0.56, isLast),
            camera.aspect * lerp(0.135, 0.4, isLast),
          ]
        : [lerp(0.68, 0.52, isLast), lerp(0.26, 0.38, isLast), lerp(0.085, 0.29, isLast)]
      disc.uSpot.value.set(x, y)
      disc.uReach.value.set(size / camera.aspect, size)
      const quiet = starUniforms['uQuiet']!.value as Vector2
      quiet.set(isTall ? 0 : isLast, isTall ? isLast * 0.8 : 0)
      scratch.set(x, y, 0.5).unproject(camera).sub(eyeA).normalize()
      const m = moonUniforms
      m.uCentre.value.copy(eyeA).addScaledVector(scratch, 420)
      m.uWide.value = (size * height * ratio) / 2
      m.uRise.value = dark
      const angle = shownAngle * RAD
      m.uLit.value
        .set(Math.sin(angle) * 0.94, -Math.sin(angle) * 0.34, -Math.cos(angle))
        .normalize()
      u.uMoon.value.set(scratch.x, scratch.y, scratch.z, shownLight * dark)
    }

    renderer.render(scene, camera)
    onFrame({ at, top: css(top), low: css(low), horizon })
  }

  // ---------------------------------------------------------------- loop
  /** Slow machines get fewer pixels first and then fewer grains. */
  let slow = 0
  let frames = 0
  const spare = (step: number): void => {
    if (step > 0.2 || !started || performance.now() - started < 1500) return
    slow += step > 0.026 ? 1 : 0
    if (++frames < 50) return
    if (slow > 34) {
      if (ratio > 1.01) ratio = Math.max(1, ratio * 0.75)
      else if (grainUniforms.uStride.value === 1) {
        grainUniforms.uStride.value = 2
        grains.geometry.setDrawRange(0, Math.floor(total / 2))
      }
      resize()
    }
    slow = frames = 0
  }

  const tick = (now: number): void => {
    request = 0
    if (isGone) return
    const step = Math.min(0.1, last ? (now - last) / 1000 : 0.016)
    if (last) spare((now - last) / 1000)
    last = now
    update(step)
    if (!isStill && isActive) request = requestAnimationFrame(tick)
    else last = 0
  }
  function wake(): void {
    if (!request && !isGone && (isActive || isStill)) request = requestAnimationFrame(tick)
  }

  const onPointer = (event: PointerEvent): void => {
    if (isStill) return
    const x = (event.clientX / width) * 2 - 1
    const y = 1 - (event.clientY / height) * 2
    const p = u.uPush.value
    push = Math.min(1, push + Math.hypot(x - p.x, y - p.y) * 0.9)
    p.x = x
    p.y = y
    if (event.pointerType === 'mouse') leanGoal.set(x, -y)
  }

  const observer = new ResizeObserver(resize)
  ratio = Math.min(devicePixelRatio, isSmall ? 2 : 1.75)
  observer.observe(canvas)
  addEventListener('pointermove', onPointer, { passive: true })
  resize()
  void loadAll()

  return {
    go: (next) => {
      goal = clamp(next, 0, PLACES.length - 1)
      at = started ? clamp(at, goal - REACH, goal + REACH) : goal
      wake()
    },
    setMoon: (angle, light) => {
      moonAngle = angle
      moonLight = light
      wake()
    },
    setActive: (next) => {
      isActive = next
      wake()
    },
    destroy: () => {
      isGone = true
      cancelAnimationFrame(request)
      observer.disconnect()
      removeEventListener('pointermove', onPointer)
      renderer.dispose()
    },
  }
}
