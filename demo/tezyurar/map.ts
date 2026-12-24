/** The picture from above during the ride: the lit way home and the courier on it. */
import data from './film.json'
import { compile, makeTexture, openGl, type Program, quad } from './gl.ts'
import type { Spot } from './ride.ts'

const { first, fork, home, cell, columns } = data.map
/** Way, metre, then the square he fills: x, y, width, height in parts of the picture. */
const cells = data.map.cells as [string, number, number, number, number, number][]

type Branch = 'c' | 't' | 'o'

const ROAD = `
precision mediump float; varying vec2 uv; uniform sampler2D tex; uniform vec3 tone; uniform float now; uniform float time; uniform float alpha;
void main() {
  vec3 m = texture2D(tex, uv).rgb;
  float p = m.r / max(m.b, .04);
  float a = m.b * smoothstep(now - .002, now + .02, p) * alpha;
  float flow = .5 + .5 * sin(p * 70. - time * 5.);
  gl_FragColor = vec4(mix(tone, vec3(1.), .12 + .22 * flow) * a, a);
}`
const PICTURE = `
precision mediump float; varying vec2 uv; uniform sampler2D tex; uniform float alpha;
void main() { gl_FragColor = texture2D(tex, uv) * alpha; }`

/** Metre of the way for a place on it. */
export const metre = (spot: Spot): number =>
  spot.way === 'm' ? first + (fork - first) * spot.at : fork + (home[spot.way] - fork) * spot.at

/** Which picture of him to show, and the square to put it in: between the two nearest stops. */
export const stand = (
  spot: Spot,
): { index: number; box: [number, number, number, number] } | null => {
  const s = metre(spot)
  const own = cells
    .map((c, index) => ({ way: c[0], s: c[1], box: c.slice(2) as number[], index }))
    .filter((c) => (c.s <= fork ? c.way === 't' : c.way === spot.way))
  const next = own.findIndex((c) => c.s >= s)
  const b = own[next === -1 ? own.length - 1 : next]
  const a = own[Math.max(0, (next === -1 ? own.length : next) - 1)]
  if (!a || !b) return null
  const k = b.s === a.s ? 0 : Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s)))
  const box = a.box.map((n, i) => n + ((b.box[i] ?? n) - n) * k)

  return { index: k < 0.5 ? a.index : b.index, box: box as [number, number, number, number] }
}

const channel = (hex: string, i: number): number =>
  parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255

export class RoadMap {
  private readonly gl: WebGLRenderingContext | null
  private readonly programs: { road: Program; picture: Program } | null = null
  private road: WebGLTexture | null = null
  private sheet: { texture: WebGLTexture; width: number; height: number } | null = null
  private branch: Branch = 'c'

  constructor(canvas: HTMLCanvasElement) {
    this.gl = openGl(canvas)
    if (this.gl)
      this.programs = { road: compile(this.gl, ROAD), picture: compile(this.gl, PICTURE) }
  }

  private upload(image: HTMLImageElement, soft: boolean): WebGLTexture | null {
    const { gl } = this
    if (!gl) return null
    const texture = makeTexture(gl)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, soft)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)

    return texture
  }

  setRoad(branch: Branch, mask: HTMLImageElement): void {
    this.branch = branch
    this.road = this.upload(mask, false)
  }

  setCourier(image: HTMLImageElement): void {
    const texture = this.upload(image, true)
    if (texture) this.sheet = { texture, width: image.naturalWidth, height: image.naturalHeight }
  }

  /** `colour` is the customer's gate; `time` in seconds makes the way flow towards home. */
  draw(spot: Spot, colour: string, time: number, arrived: number): void {
    const { gl, programs } = this
    if (!gl || !programs) return
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (this.road) {
      gl.useProgram(programs.road.id)
      gl.bindTexture(gl.TEXTURE_2D, this.road)
      const now = 0.02 + (0.98 * (metre(spot) - 2)) / (home[this.branch] - 2)
      gl.uniform3f(
        programs.road.at('tone'),
        channel(colour, 0),
        channel(colour, 1),
        channel(colour, 2),
      )
      gl.uniform1f(programs.road.at('now'), now)
      gl.uniform1f(programs.road.at('time'), time)
      quad(gl, programs.road, [0.5, 1, 1, 1], undefined, 1 - arrived)
    }
    const place = stand(spot)
    if (this.sheet && place) {
      const { texture, width, height } = this.sheet
      const [x, y, w, h] = place.box
      gl.useProgram(programs.picture.id)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      quad(
        gl,
        programs.picture,
        [x + w / 2, y + h, w, h],
        [
          ((place.index % columns) * cell) / width,
          (Math.floor(place.index / columns) * cell) / height,
          cell / width,
          cell / height,
        ],
        1 - arrived,
      )
    }
  }

  dispose(): void {
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
