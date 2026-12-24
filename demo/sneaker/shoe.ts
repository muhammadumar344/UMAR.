import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  Vector3,
  type Side,
} from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * A low-top sneaker built from formulas, so the page loads no model file.
 *
 * Space: x runs heel (-1.5) to toe (1.5), y is up, z is across. The upper is one
 * surface addressed by `u` (0 heel, 1 toe) and `a` (0 at the sole, 1 along the
 * top centre line) on each side. Panels, laces and collar are all placed by
 * asking that same surface for points, so they always sit on the shoe.
 */
export type Part = 'upper' | 'panels' | 'laces' | 'sole'

export interface Shoe {
  group: Group
  setColor: (part: Part, color: string) => void
  /** 0 is a finished shoe, 1 is laid out layer by layer. */
  setExplode: (amount: number) => void
  /** Point on each layer that a label can follow. */
  anchors: Record<Layer, () => Vector3>
}

export type Layer = 'laces' | 'panels' | 'upper' | 'insole' | 'midsole' | 'outsole'

type Table = [at: number, value: number][]

const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value))
const smooth = (value: number): number => value * value * (3 - 2 * value)

/**
 * Smooth curve through a table of values. Monotone cubic, so it never overshoots
 * between two points and leaves no waves along the shoe's edges.
 */
const curve = (table: Table): ((at: number) => number) => {
  const slopes = table.slice(1).map(([x, y], i) => {
    const [px, py] = table[i] ?? [0, 0]
    return (y - py) / (x - px)
  })
  const tangents = table.map((_, i) => {
    const before = slopes[i - 1]
    const after = slopes[i]
    if (before === undefined || after === undefined) return before ?? after ?? 0
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })

  return (at) => {
    const last = table.length - 1
    if (at <= (table[0]?.[0] ?? 0)) return table[0]?.[1] ?? 0
    if (at >= (table[last]?.[0] ?? 1)) return table[last]?.[1] ?? 0

    const i = table.findIndex(([x]) => x > at) - 1
    const [x0, y0] = table[i] ?? [0, 0]
    const [x1, y1] = table[i + 1] ?? [1, 0]
    const width = x1 - x0
    const t = (at - x0) / width
    const rest = 1 - t
    return (
      rest * rest * (1 + 2 * t) * y0 +
      t * t * (3 - 2 * t) * y1 +
      width * t * rest * (rest * (tangents[i] ?? 0) - t * (tangents[i + 1] ?? 0))
    )
  }
}

/* ---------- Footprint ---------- */

const bodyWidth = curve([
  [0, 0.37],
  [0.2, 0.4],
  [0.42, 0.385],
  [0.7, 0.54],
  [0.82, 0.53],
  [1, 0.4],
])

/** Half width of the footprint, rounded off at heel and toe. */
const halfWidth = (u: number): number => {
  const heel = u < 0.13 ? Math.sqrt(1 - Math.pow(1 - u / 0.13, 2)) : 1
  const toe = u > 0.74 ? Math.pow(1 - Math.pow((u - 0.74) / 0.26, 2.3), 0.5) : 1
  return bodyWidth(u) * heel * toe
}

/** Feet curve: the toe drifts towards the big-toe side. */
const centre = curve([
  [0, 0],
  [0.4, -0.02],
  [0.75, 0.05],
  [1, 0.13],
])

const lengthAt = (u: number): number => -1.5 + 3 * u

/** Top of the sole. Thick heel, thinner forefoot, slight toe spring. */
const soleTop = curve([
  [0, 0.44],
  [0.3, 0.42],
  [0.65, 0.31],
  [0.85, 0.33],
  [1, 0.42],
])

const soleBottom = curve([
  [0, 0.05],
  [0.12, 0],
  [0.72, 0],
  [1, 0.17],
])

/* ---------- Upper ---------- */

/** Height of the upper above the sole along the centre line. */
const upperHeight = curve([
  [0, 0.98],
  [0.1, 0.98],
  [0.24, 0.86],
  [0.4, 0.95],
  [0.52, 0.82],
  [0.68, 0.59],
  [0.84, 0.47],
  [0.94, 0.37],
  [1, 0.22],
])

/** Half-angle left open at the top: wide at the ankle, a narrow throat under the laces. */
const opening = curve([
  [0.03, 0],
  [0.06, 0.36],
  [0.12, 0.62],
  [0.22, 0.72],
  [0.32, 0.62],
  [0.41, 0.38],
  [0.5, 0.28],
  [0.6, 0.2],
  [0.67, 0],
])

/** A point of the upper, pushed `lift` away from the surface. */
const upperPoint = (u: number, a: number, side: 1 | -1, lift = 0): Vector3 => {
  const angle = a * (Math.PI / 2 - opening(u))
  const cos = Math.pow(Math.max(0, Math.cos(angle)), 0.74)
  const sin = Math.pow(Math.sin(angle), 0.86)
  // The walls lean in towards the ankle.
  const lean = 1 - 0.2 * Math.pow(a, 2) * clamp((0.62 - u) / 0.4)
  const width = halfWidth(u) * 0.985 * lean
  const height = upperHeight(u)
  // Heel and toe narrow to a line where both sides meet. There "outwards" means
  // along the shoe, or the two halves of a panel would split apart.
  const across = clamp(width / 0.25)
  const along = (1 - across) * (u < 0.5 ? -1 : 1)

  return new Vector3(
    lengthAt(u) + along * lift + (u < 0.2 ? (0.2 - u) * -0.16 * Math.sin(angle * 2) : 0),
    soleTop(u) - 0.05 + sin * (height + lift),
    centre(u) + side * cos * (width + across * lift),
  )
}

/* ---------- Geometry helpers ---------- */

const grid = (
  columns: number,
  rows: number,
  point: (column: number, row: number) => Vector3,
  flip = false,
): BufferGeometry => {
  const positions = new Float32Array((columns + 1) * (rows + 1) * 3)
  const uvs = new Float32Array((columns + 1) * (rows + 1) * 2)
  const index: number[] = []

  for (let i = 0; i <= columns; i += 1) {
    for (let j = 0; j <= rows; j += 1) {
      const at = i * (rows + 1) + j
      point(i / columns, j / rows).toArray(positions, at * 3)
      uvs[at * 2] = i / columns
      uvs[at * 2 + 1] = j / rows
      if (i === columns || j === rows) continue
      const below = at + rows + 1
      index.push(
        ...(flip
          ? [at, at + 1, below, below, at + 1, below + 1]
          : [at, below, at + 1, below, below + 1, at + 1]),
      )
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** Welds the seam of a surface that closes on itself, so shading runs across it. */
const weld = (geometry: BufferGeometry): BufferGeometry => {
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  const welded = mergeVertices(geometry, 1e-4)
  welded.computeVertexNormals()
  return welded
}

/** Tube with a radius that may change along the way, and a flattened section. */
const sweep = (
  points: Vector3[],
  radius: (t: number) => number,
  { closed = false, segments = 80, flat = 1 } = {},
): BufferGeometry => {
  const path = new CatmullRomCurve3(points, closed, 'centripetal')
  const frames = path.computeFrenetFrames(segments, closed)
  return weld(
    grid(segments, 12, (t, around) => {
      const i = Math.round(t * segments)
      const angle = around * Math.PI * 2
      const normal = frames.normals[i] ?? new Vector3(0, 1, 0)
      const binormal = frames.binormals[i] ?? new Vector3(0, 0, 1)
      const r = radius(t)
      return path
        .getPointAt(t)
        .addScaledVector(normal, Math.cos(angle) * r * flat)
        .addScaledVector(binormal, Math.sin(angle) * r)
    }),
  )
}

/** Denser near heel and toe, where the outline bends hardest. */
const spread = (t: number): number => (1 - Math.cos(Math.PI * t)) / 2

const shell = (side: 1 | -1, lift: number): BufferGeometry =>
  grid(120, 40, (t, a) => upperPoint(spread(t), a, side, lift), side === -1)

/**
 * A panel stitched onto the upper: a patch of the same surface, raised, with its
 * edges pressed down so it reads as a separate piece of material.
 */
const panel = (
  side: 1 | -1,
  [from, to]: [number, number],
  low: (t: number) => number,
  high: (t: number) => number,
  { lift = 0.028, wraps }: { lift?: number; wraps?: 'heel' | 'toe' } = {},
): BufferGeometry =>
  grid(
    64,
    28,
    (t, v) => {
      const a = low(t) + (high(t) - low(t)) * v
      const u = from + (to - from) * t
      // Where the panel carries on around heel or toe there is no edge to press down.
      const edge = Math.min(wraps === 'heel' ? 1 : t, wraps === 'toe' ? 1 : 1 - t, v, 1 - v)
      return upperPoint(u, a, side, lift * Math.pow(clamp(edge / 0.07), 0.5) - 0.002)
    },
    side === -1,
  )

/** Walks around the footprint: up one side, back down the other. */
const outline = (t: number, grow: number): [x: number, z: number, u: number] => {
  const side = t < 0.5 ? 1 : -1
  const u = spread(t < 0.5 ? t * 2 : 2 - t * 2)
  // Grow lengthwise too, or heel and toe would not stick out past the upper.
  const x = lengthAt(u) + (u - 0.5) * 2 * grow * Math.pow(Math.abs(u - 0.5) * 2, 6)
  const width = Math.max(0, halfWidth(u) + grow * Math.pow(halfWidth(u) / 0.4, 0.4))
  return [x, centre(u) + side * width, u]
}

const slab = (
  profile: [grow: number, height: number][],
  bottom: (u: number) => number,
  top: (u: number) => number,
): BufferGeometry => {
  // The profile is closed towards the middle at both ends, which makes the caps.
  const rows: [number, number, number][] = [
    [0, profile[0]?.[1] ?? 0, 0],
    ...profile.map(([grow, height]): [number, number, number] => [grow, height, 1]),
    [0, profile[profile.length - 1]?.[1] ?? 1, 0],
  ]

  return weld(
    grid(220, rows.length - 1, (t, v) => {
      const [grow, height, reach] = rows[Math.round(v * (rows.length - 1))] ?? [0, 0, 0]
      const [x, z, u] = outline(t, grow)
      return new Vector3(x, bottom(u) + (top(u) - bottom(u)) * height, reach === 0 ? centre(u) : z)
    }),
  )
}

/* ---------- Surface texture ---------- */

/** Small knit pattern used as a bump map, drawn once on a canvas. */
const knit = (): CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')
  if (context) {
    context.fillStyle = '#777'
    context.fillRect(0, 0, 64, 64)
    context.lineWidth = 5
    context.lineCap = 'round'
    for (let y = -16; y < 80; y += 16) {
      for (let x = 0; x < 64; x += 16) {
        context.strokeStyle = '#eee'
        context.beginPath()
        context.moveTo(x + 2, y)
        context.lineTo(x + 8, y + 10)
        context.lineTo(x + 14, y)
        context.stroke()
      }
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(34, 11)
  return texture
}

/* ---------- Assembly ---------- */

export const buildShoe = (): Shoe => {
  const material = (roughness: number, side: Side = DoubleSide): MeshStandardMaterial =>
    new MeshStandardMaterial({ roughness, side })

  const materials = {
    upper: material(0.86),
    panels: material(0.5),
    laces: material(0.8),
    sole: material(0.62),
  }
  const lining = material(0.95, BackSide)
  const insoleMaterial = material(0.9)
  const outsoleMaterial = material(0.75)

  const bump = knit()
  materials.upper.bumpMap = bump
  materials.upper.bumpScale = 1.6

  const layers: Record<Layer, Group> = {
    laces: new Group(),
    panels: new Group(),
    upper: new Group(),
    insole: new Group(),
    midsole: new Group(),
    outsole: new Group(),
  }
  const add = (layer: Layer, geometry: BufferGeometry, surface: MeshStandardMaterial): void => {
    const mesh = new Mesh(geometry, surface)
    // Panels lie flat on the upper; their own shadow would only leak inside the shoe.
    mesh.castShadow = layer !== 'panels'
    mesh.receiveShadow = true
    layers[layer].add(mesh)
  }

  for (const side of [1, -1] as const) {
    add('upper', shell(side, 0), materials.upper)
    add('upper', shell(side, -0.03), lining)

    // Heel counter, toe guard and the lace stay.
    add(
      'panels',
      panel(
        side,
        [0, 0.21],
        () => 0,
        (t) => 0.9 - 0.5 * smooth(t),
        { wraps: 'heel' },
      ),
      materials.panels,
    )
    add(
      'panels',
      panel(
        side,
        [0.78, 1],
        () => 0,
        (t) => 0.3 + 0.28 * smooth(t),
        { wraps: 'toe' },
      ),
      materials.panels,
    )
    add(
      'panels',
      panel(
        side,
        [0.385, 0.71],
        (t) => 0.68 + 0.1 * t,
        () => 0.985,
      ),
      materials.panels,
    )

    // The mark: a staircase climbing towards the laces. "Qadam" means step.
    add(
      'panels',
      panel(
        side,
        [0.36, 0.62],
        () => 0.09,
        (t) => [0.56, 0.41, 0.26][Math.min(2, Math.floor(t * 3))] ?? 0.26,
        { lift: 0.022 },
      ),
      materials.panels,
    )
  }

  // Padded collar around the ankle.
  const rim: Vector3[] = []
  for (let i = 0; i <= 22; i += 1) rim.push(upperPoint(0.42 - (0.392 * i) / 22, 1, 1))
  for (let i = 1; i <= 22; i += 1) rim.push(upperPoint(0.028 + (0.392 * i) / 22, 1, -1))
  add(
    'upper',
    sweep(rim, () => 0.052, { segments: 140 }),
    materials.upper,
  )

  // Tongue: starts under the laces and stands up out of the opening.
  const tongueAt = (u: number, height: number): Vector3 =>
    new Vector3(lengthAt(u), soleTop(u) + height, centre(u))
  const tongue = new CatmullRomCurve3([
    tongueAt(0.7, 0.44),
    tongueAt(0.6, 0.65),
    tongueAt(0.5, 0.81),
    tongueAt(0.42, 0.95),
    tongueAt(0.37, 1.05),
    tongueAt(0.345, 1.12),
  ])
  add(
    'upper',
    weld(
      grid(40, 20, (t, around) => {
        const point = tongue.getPointAt(t)
        const tangent = tongue.getTangentAt(t)
        const angle = around * Math.PI * 2
        const end = t > 0.93 ? Math.sqrt(1 - Math.pow((t - 0.93) / 0.07, 2)) : 1
        const width = (0.17 + 0.09 * t) * (0.35 + 0.65 * end)
        const thickness = (0.03 + 0.03 * t) * end
        const across = Math.cos(angle) * width
        const up = Math.sin(angle) * thickness - 0.9 * across * across
        return point.add(new Vector3(-tangent.y * up, tangent.x * -up * -1, across))
      }),
    ),
    materials.upper,
  )

  // Laces: each one runs from an eyelet over the tongue to the next eyelet up.
  const rows = 6
  const eyelet = (row: number, side: 1 | -1, lift: number): Vector3 =>
    upperPoint(0.645 - row * 0.044, 0.9, side, lift)
  for (let row = 0; row < rows; row += 1) {
    for (const side of [1, -1] as const) {
      const from = eyelet(row, side, -0.02)
      const to = eyelet(Math.min(row + 1, rows - 1), side === 1 ? -1 : 1, -0.02)
      const middle = from.clone().lerp(to, 0.5)
      middle.y = Math.max(from.y, to.y) + (side === 1 ? 0.12 : 0.095)
      const quarter = from
        .clone()
        .lerp(middle, 0.5)
        .setY(middle.y - 0.012)
      const threeQuarter = to
        .clone()
        .lerp(middle, 0.5)
        .setY(middle.y - 0.012)
      add(
        'laces',
        sweep([from, quarter, middle, threeQuarter, to], () => 0.024, { segments: 28 }),
        materials.laces,
      )
    }
  }

  // Bow.
  const knot = eyelet(rows - 1, 1, 0.02).lerp(eyelet(rows - 1, -1, 0.02), 0.5)
  knot.y += 0.12
  for (const side of [1, -1] as const) {
    const at = (x: number, y: number, z: number): Vector3 =>
      new Vector3(knot.x + x, knot.y + y, knot.z + side * z)
    add(
      'laces',
      sweep(
        [
          at(0, 0, 0),
          at(0.05, 0.07, 0.14),
          at(0.12, 0.02, 0.31),
          at(0.2, -0.06, 0.3),
          at(0.12, -0.01, 0.13),
          at(0, 0, 0),
        ],
        () => 0.024,
        { segments: 50, flat: 0.7 },
      ),
      materials.laces,
    )
    add(
      'laces',
      sweep(
        [at(0, 0, 0), at(0.12, 0.02, 0.09), at(0.24, -0.07, 0.17), at(0.31, -0.2, 0.2)],
        () => 0.024,
        {
          segments: 30,
          flat: 0.7,
        },
      ),
      materials.laces,
    )
  }
  add(
    'laces',
    sweep(
      [knot.clone().add(new Vector3(-0.04, 0, 0)), knot.clone().add(new Vector3(0.05, 0.015, 0))],
      () => 0.05,
      { segments: 8 },
    ),
    materials.laces,
  )

  add(
    'insole',
    slab(
      [
        [-0.09, 0],
        [-0.07, 0.4],
        [-0.07, 0.8],
        [-0.1, 1],
      ],
      (u) => soleTop(u) - 0.045,
      (u) => soleTop(u) + 0.03,
    ),
    insoleMaterial,
  )
  // Midsole bulges at half height, like foam that has been stood on.
  add(
    'midsole',
    slab(
      [
        [0.03, 0],
        [0.07, 0.05],
        [0.098, 0.22],
        [0.1, 0.42],
        [0.082, 0.58],
        [0.092, 0.64],
        [0.088, 0.82],
        [0.066, 0.96],
        [0.03, 1],
      ],
      (u) => soleBottom(u) + 0.055,
      soleTop,
    ),
    materials.sole,
  )
  add(
    'outsole',
    slab(
      [
        [0.02, 0],
        [0.06, 0.12],
        [0.072, 0.5],
        [0.066, 1],
        [0.03, 1.04],
      ],
      soleBottom,
      (u) => soleBottom(u) + 0.06,
    ),
    outsoleMaterial,
  )

  const group = new Group()
  const offsets: Record<Layer, number> = {
    laces: 2.1,
    panels: 1.62,
    upper: 0.62,
    insole: 0.2,
    midsole: -0.32,
    outsole: -0.8,
  }
  for (const layer of Object.values(layers)) group.add(layer)

  const colour = new Color()
  const setColor = (part: Part, value: string): void => {
    materials[part].color.set(value)
    colour.set(value)
    // Neighbours that are never chosen on their own follow the chosen part.
    if (part === 'upper') lining.color.copy(colour).multiplyScalar(0.55)
    if (part === 'panels') {
      insoleMaterial.color.copy(colour)
      outsoleMaterial.color.copy(colour)
    }
  }

  const anchorPoints: Record<Layer, Vector3> = {
    laces: new Vector3(lengthAt(0.58), 1.26, 0.1),
    panels: new Vector3(lengthAt(0.94), 0.6, 0.2),
    upper: new Vector3(lengthAt(0.95), 0.55, 0.15),
    insole: new Vector3(lengthAt(0.03), 0.44, 0.1),
    midsole: new Vector3(lengthAt(0.99), 0.32, 0.2),
    outsole: new Vector3(lengthAt(0.02), 0.08, 0.2),
  }

  return {
    group,
    setColor,
    setExplode: (amount) => {
      for (const [name, layer] of Object.entries(layers)) {
        layer.position.y = offsets[name as Layer] * amount
      }
    },
    anchors: Object.fromEntries(
      Object.entries(anchorPoints).map(([name, point]) => [
        name,
        () => layers[name as Layer].localToWorld(point.clone()),
      ]),
    ) as Shoe['anchors'],
  }
}
