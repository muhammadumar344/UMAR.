import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  NearestFilter,
  RGBAIntegerFormat,
  RGFormat,
  Sphere,
  UnsignedByteType,
  UnsignedShortType,
} from 'three'

export const texture = (
  data: Uint8Array<ArrayBuffer> | Uint16Array<ArrayBuffer>,
  width: number,
  height: number,
): DataTexture => {
  const isWide = data instanceof Uint16Array
  const map = new DataTexture(
    data,
    width,
    height,
    RGBAIntegerFormat,
    isWide ? UnsignedShortType : UnsignedByteType,
  )
  map.internalFormat = isWide ? 'RGBA16UI' : 'RGBA8UI'
  map.minFilter = map.magFilter = NearestFilter
  map.needsUpdate = true
  return map
}

export const shadeTexture = (data: Uint8Array<ArrayBuffer>, size: number): DataTexture => {
  const map = new DataTexture(data, size, size, RGFormat, UnsignedByteType)
  map.minFilter = map.magFilter = LinearFilter
  map.unpackAlignment = 1
  map.needsUpdate = true
  return map
}

/** Points need no coordinates of their own: the shader looks them up by number. */
export const numbered = <G extends BufferGeometry>(geometry: G, count: number): G => {
  geometry.setAttribute('position', new BufferAttribute(new Uint8Array(count), 1))
  geometry.setDrawRange(0, count)
  geometry.boundingSphere = new Sphere()
  return geometry
}

/** Rings that grow with the distance, so that near sand is as detailed as it looks. */
export const groundGeometry = (rings: number, spokes: number): BufferGeometry => {
  const places = new Float32Array((rings + 1) * spokes * 3)
  const faces: number[] = []
  for (let j = 0; j <= rings; j++) {
    const radius = j === 0 ? 0 : 1.2 * (Math.exp((j / rings) * 6.9) - 0.9)
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2
      places.set([Math.cos(a) * radius, 0, Math.sin(a) * radius], (j * spokes + i) * 3)
      if (j === rings) continue
      const next = (i + 1) % spokes
      const [p, q] = [j * spokes + i, j * spokes + next]
      faces.push(p, q, p + spokes, q, q + spokes, p + spokes)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(places, 3))
  geometry.setIndex(faces)
  return geometry
}

export const starGeometry = (count: number): BufferGeometry => {
  const stars = new Float32Array(count * 4)
  let seed = 11
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2
    // every third star belongs to the Milky Way, a belt that leans across the sky
    const isBelt = i % 3 === 0
    const lift = isBelt ? (random() + random() + random() - 1.5) * 0.22 : random() * 2 - 1
    const flat = Math.sqrt(1 - lift * lift)
    const [x, y, z] = [Math.cos(angle) * flat, lift, Math.sin(angle) * flat]
    const [c, s] = isBelt ? [Math.cos(1.05), Math.sin(1.05)] : [1, 0]
    const up = y * c - x * s
    stars.set([x * c + y * s, Math.abs(up), z, random() ** (isBelt ? 5 : 2.6)], i * 4)
  }
  const geometry = numbered(new BufferGeometry(), count)
  geometry.setAttribute('aStar', new BufferAttribute(stars, 4))
  return geometry
}

export const moonGeometry = (count: number): BufferGeometry => {
  const loose = Math.round(count / 90)
  const points = new Float32Array((count + loose) * 4)
  for (let i = 0; i < count + loose; i++) {
    const n = i < count ? i : ((i - count) * 89) % (count * 0.6)
    const z = 1 - (n / count) * 1.06
    const flat = Math.sqrt(1 - z * z)
    const a = n * 2.39996323
    points.set([Math.cos(a) * flat, Math.sin(a) * flat, z, i < count ? 0 : 1], i * 4)
  }
  const geometry = numbered(new BufferGeometry(), count + loose)
  geometry.setAttribute('aPoint', new BufferAttribute(points, 4))
  return geometry
}
