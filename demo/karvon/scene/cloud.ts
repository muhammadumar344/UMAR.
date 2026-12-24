/**
 * Every monument is a cloud of grains. A file holds, for each grain, its place,
 * the direction it faces, its colour and how much light reaches it; the last
 * part is a map of the shadows the monument throws on the sand.
 */
export interface Cloud {
  count: number
  /** x, y, z and the packed direction of every grain. */
  places: Uint16Array<ArrayBuffer>
  /** Colour in two bytes, light from the sky, light from the sun or the fire. */
  looks: Uint8Array<ArrayBuffer>
  /** Corner of the bounding box and the size of one step in metres. */
  box: [number, number, number, number]
  keyScale: number
  shade: { data: Uint8Array<ArrayBuffer>; size: number; half: number } | null
}

const HEAD = 32
const PLANES = 12

/** Turns the bytes of a file into textures. Places are stored as steps from the grain before. */
export const readCloud = (bytes: Uint8Array): Cloud => {
  const head = new DataView(bytes.buffer, bytes.byteOffset, HEAD)
  const count = head.getUint32(0, true)
  const size = head.getUint32(20, true)
  if (bytes.length !== HEAD + count * PLANES + size * size * 2) throw new Error('Broken cloud file')

  const rows = Math.ceil(count / ROW)
  const places = new Uint16Array(rows * ROW * 4)
  const looks = new Uint8Array(rows * ROW * 4)
  const at = (plane: number, index: number): number => bytes[HEAD + plane * count + index] ?? 0

  for (let axis = 0; axis < 3; axis++) {
    let value = 0
    for (let i = 0; i < count; i++) {
      const step = at(axis * 2, i) | (at(axis * 2 + 1, i) << 8)
      value = (value + ((step >>> 1) ^ -(step & 1))) & 65535
      places[i * 4 + axis] = value
    }
  }
  for (let i = 0; i < count; i++) {
    places[i * 4 + 3] = at(6, i) | (at(7, i) << 8)
    for (let k = 0; k < 4; k++) looks[i * 4 + k] = at(8 + k, i)
  }

  const data = new Uint8Array(size * size * 2)
  for (let channel = 0; channel < 2; channel++) {
    const start = HEAD + count * PLANES + channel * size * size
    for (let row = 0; row < size; row++) {
      let value = 0
      for (let i = row * size; i < (row + 1) * size; i++) {
        value = (value + (bytes[start + i] ?? 0)) & 255
        data[i * 2 + channel] = value
      }
    }
  }

  return {
    count,
    places,
    looks,
    box: [
      head.getFloat32(4, true),
      head.getFloat32(8, true),
      head.getFloat32(12, true),
      head.getFloat32(16, true),
    ],
    keyScale: head.getFloat32(28, true),
    shade: size ? { data, size, half: head.getFloat32(24, true) } : null,
  }
}

/** Grains per texture row; the shaders rely on it being 512. */
export const ROW = 512

export const loadCloud = async (url: string): Promise<Cloud> => {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`)
  const plain = response.body.pipeThrough(new DecompressionStream('gzip'))
  return readCloud(new Uint8Array(await new Response(plain).arrayBuffer()))
}

/** Loose sand for the desert, where no monument stands: a wide, thin layer blown by the wind. */
export const looseSand = (count: number): Cloud => {
  const rows = Math.ceil(count / ROW)
  const places = new Uint16Array(rows * ROW * 4)
  const looks = new Uint8Array(rows * ROW * 4)
  let seed = 7
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const across = Array.from({ length: count }, random).sort((a, b) => a - b)
  for (let i = 0; i < count; i++) {
    places[i * 4] = (across[i] ?? 0) * 65535
    places[i * 4 + 1] = random() ** 3 * 700
    places[i * 4 + 2] = random() * 48000
    places[i * 4 + 3] = 127 | (127 << 8)
    const warm = random()
    const colour = ((27 + warm * 4) << 11) | ((37 + warm * 12) << 5) | (12 + warm * 7)
    looks[i * 4] = colour & 255
    looks[i * 4 + 1] = colour >> 8
    looks[i * 4 + 2] = 230
    looks[i * 4 + 3] = 90
  }
  return { count, places, looks, box: [-75, 0, -80, 150 / 65535], keyScale: 2, shade: null }
}
