/**
 * Plays the ride. Every clip is one video: the picture on top and, below it at half size, two grey
 * pictures: how solid it is, and what stands nearer than the courier. A small shader joins them, so
 * the sky stays empty and the words of the page can stand behind the houses. The courier is a
 * separate picture in the colour of the customer's gate; leaves and lamp posts can hide him.
 */
import { compile, type Four, makeTexture, openGl, type Program, quad } from './gl.ts'
import type { Clip } from './ride.ts'

/** Foot point x, y, height (all in parts of the picture) and heading in radians. */
export type Pose = Four

export interface Rider {
  pose: Pose
  lean: number
  /** 0…1, used when he rides into the open gate. */
  fade: number
  /** How brightly his lamp shines. */
  lamp: number
}

/** The courier seen from behind, one square picture per heading, in rows. */
export interface RiderSheet {
  image: HTMLImageElement
  cell: number
  columns: number
  yaws: number[]
  /** Where his wheels touch the road and how tall a 3.2 m pole is, in parts of the cell. */
  foot: number
  pole: number
}

const SIZE = 1080
const FILM = `
precision mediump float; varying vec2 uv; varying vec2 at; uniform sampler2D tex; uniform float alpha;
void main() {
  vec3 c = texture2D(tex, vec2(uv.x, uv.y * .6666)).rgb;
  float a = smoothstep(.06, .94, texture2D(tex, vec2(uv.x * .499, .6676 + uv.y * .3318)).g) * alpha;
  gl_FragColor = vec4(c * a, a);
}`
/** 1 where the courier can be seen, 0 where something stands before him. */
const SEEN = `
uniform sampler2D film; uniform float hide;
float seen() { return 1. - hide * smoothstep(.3, .7, texture2D(film, vec2(.501 + at.x * .499, .6676 + at.y * .3318)).g); }`
const PICTURE = `
precision mediump float; varying vec2 uv; varying vec2 at; uniform sampler2D tex; uniform float alpha; ${SEEN}
void main() { gl_FragColor = texture2D(tex, uv) * alpha * seen(); }`
const GLOW = `
precision mediump float; varying vec2 uv; varying vec2 at; uniform vec4 tone; uniform float alpha; ${SEEN}
void main() { float d = length(uv * 2. - 1.); float a = pow(max(0., 1. - d), 1.6) * alpha * seen(); gl_FragColor = vec4(tone.rgb * a, a * tone.a); }`

export class Film {
  readonly depth: boolean
  onframe: (clip: Clip, t: number) => void = () => undefined
  onend: (clip: Clip) => void = () => undefined

  private readonly gl: WebGLRenderingContext | null
  private readonly flat: CanvasRenderingContext2D | null = null
  private readonly videos = new Map<Clip, HTMLVideoElement>()
  /** The moment each video really shows: a busy computer falls behind the clock of the video. */
  private readonly shown = new WeakMap<HTMLVideoElement, number>()
  private readonly links: string[] = []
  private readonly textures = new Map<HTMLImageElement, WebGLTexture>()
  private programs: Record<'film' | 'picture' | 'glow', Program> | null = null
  private frame: WebGLTexture | null = null
  private clip: Clip | null = null
  private playing = false
  private raf = 0
  private speed = 0
  private last = 0
  private rider: Rider | null = null
  private sheet: RiderSheet | null = null
  private stopAtEnd = true
  private gasOn = false
  private calm: boolean

  constructor(canvas: HTMLCanvasElement, calm = false) {
    this.calm = calm
    canvas.width = SIZE
    canvas.height = SIZE
    this.gl = openGl(canvas)
    this.depth = Boolean(this.gl)
    if (this.gl) {
      this.programs = {
        film: compile(this.gl, FILM),
        picture: compile(this.gl, PICTURE),
        glow: compile(this.gl, GLOW),
      }
      this.frame = makeTexture(this.gl)
    } else this.flat = canvas.getContext('2d')
  }

  setRiderSheet(sheet: RiderSheet): void {
    this.sheet = sheet
    this.draw()
  }

  /** Downloads a clip whole, so that it cannot stop half way. */
  async load(clip: Clip, url: string, signal: AbortSignal): Promise<void> {
    if (this.videos.has(clip)) return
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    const link = URL.createObjectURL(await response.blob())
    this.links.push(link)
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = link
    this.videos.set(clip, video)
    this.follow(video)
    await new Promise<void>((resolve, reject) => {
      const nudge = window.setTimeout(() => {
        // iPhones may keep the first picture back until the video is asked to play
        window.setTimeout(resolve, 2500)
        void video
          .play()
          .then(() => video.pause())
          .catch(() => undefined)
          .then(resolve)
      }, 1500)
      video.addEventListener(
        'loadeddata',
        () => {
          window.clearTimeout(nudge)
          resolve()
        },
        { once: true },
      )
      video.addEventListener(
        'error',
        () => {
          window.clearTimeout(nudge)
          this.videos.delete(clip)
          reject(new Error(`Cannot play ${clip}`))
        },
        { once: true },
      )
      video.load()
    })
  }

  private follow(video: HTMLVideoElement): void {
    if (!('requestVideoFrameCallback' in video)) return
    const note: VideoFrameRequestCallback = (_now, { mediaTime }) => {
      this.shown.set(video, mediaTime)
      // he stands still, but the picture under him came only now
      if (!this.playing && this.clip && this.videos.get(this.clip) === video) this.draw()
      video.requestVideoFrameCallback(note)
    }
    video.requestVideoFrameCallback(note)
  }

  has(clip: Clip): boolean {
    return (this.videos.get(clip)?.readyState ?? 0) >= 2
  }

  /** Shows the first (or last) picture of a clip without playing it. */
  async show(clip: Clip, end = false): Promise<void> {
    const video = this.videos.get(clip)
    if (!video) return
    this.clip = clip
    const time = end ? Math.max(0, video.duration - 0.02) : 0
    if (Math.abs(video.currentTime - time) > 0.001)
      await new Promise<void>((resolve) => {
        video.addEventListener('seeked', () => resolve(), { once: true })
        // a phone that saves power may never get there: the order goes on without the picture
        window.setTimeout(resolve, 1500)
        video.currentTime = time
      })
    this.shown.set(video, time)
    this.onframe(clip, end ? 1 : 0)
    this.draw()
  }

  /**
   * Starts a clip with the speed he already has. He rides while the gas is on;
   * `stop` makes him brake before the end of the clip.
   */
  async start(clip: Clip, stop: boolean): Promise<void> {
    const video = this.videos.get(clip)
    if (!video) return
    if (this.calm) {
      await this.show(clip, true)
      this.speed = 0
      this.onend(clip)

      return
    }
    if (video.currentTime > 0) await this.show(clip)
    this.clip = clip
    this.stopAtEnd = stop
    this.playing = true
    this.last = performance.now()
    cancelAnimationFrame(this.raf)
    this.raf = requestAnimationFrame(this.step)
  }

  private readonly step = (now: number): void => {
    const video = this.clip && this.videos.get(this.clip)
    if (!video || !this.clip) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    const left = video.duration - video.currentTime
    const room = this.stopAtEnd && left < 0.9 ? Math.max(0.28, left / 0.9) : 1
    const goal = this.gasOn ? room : 0
    this.speed += Math.max(-dt * 1.7, Math.min(dt * 1.4, goal - this.speed))
    const over = video.ended || left < 0.02
    if (over || this.speed < 0.05) {
      if (!video.paused) video.pause()
    } else {
      video.playbackRate = Math.max(0.12, Math.min(1, this.speed))
      if (video.paused) this.roll(video)
    }
    const moment = this.shown.get(video) ?? video.currentTime
    this.onframe(this.clip, over ? 1 : moment / video.duration)
    this.draw()
    if (over) {
      this.playing = false
      if (this.stopAtEnd) this.speed = 0
      void this.arrive(this.clip, this.stopAtEnd && video.duration - moment > 0.12)
    } else this.raf = requestAnimationFrame(this.step)
  }

  /** The question is asked on the last picture, so a late picture has to catch up first. */
  private async arrive(clip: Clip, late: boolean): Promise<void> {
    if (late) await this.show(clip, true)
    this.onend(clip)
  }

  private roll(video: HTMLVideoElement): void {
    video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return
      // The browser refuses to play: jump from stop to stop instead.
      this.calm = true
      if (this.clip && this.playing) {
        this.playing = false
        cancelAnimationFrame(this.raf)
        void this.start(this.clip, this.stopAtEnd)
      }
    })
  }

  setGas(on: boolean): void {
    this.gasOn = on
  }

  get velocity(): number {
    return this.speed
  }

  get moving(): boolean {
    return this.playing
  }

  setRider(rider: Rider | null): void {
    this.rider = rider
  }

  draw(): void {
    const video = this.clip && this.videos.get(this.clip)
    const ready = Boolean(video && video.readyState >= 2)
    const { gl, flat } = this
    if (gl && this.programs) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (video && ready) {
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, this.frame)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
        gl.useProgram(this.programs.film.id)
        quad(gl, this.programs.film, [0.5, 1, 1, 1])
        // the second half of the grey pictures hides the courier behind near things
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, this.frame)
        gl.activeTexture(gl.TEXTURE0)
      }
    } else if (flat) {
      flat.clearRect(0, 0, SIZE, SIZE)
      if (video && ready) flat.drawImage(video, 0, 0, SIZE, SIZE, 0, 0, SIZE, SIZE)
    }
    if (this.rider && this.sheet) this.drawRider(this.rider, this.sheet)
  }

  private drawRider({ pose, lean, fade, lamp }: Rider, sheet: RiderSheet): void {
    const [x, y, h, yaw] = pose
    const { image, cell, columns, yaws, foot, pole } = sheet
    const side = h / pole
    let best = 0
    yaws.forEach((v, i) => {
      if (Math.abs(v - yaw) < Math.abs((yaws[best] ?? 0) - yaw)) best = i
    })
    // his lamp on the road ahead, then the shadow under the wheels
    const ahead = x + Math.sin(yaw) * h * 0.9
    if (lamp > 0)
      this.glow([ahead, y - h * 0.02, h * 1.5, h * 0.62], [1, 0.82, 0.5, 0], 0.5 * lamp * fade)
    this.glow([x, y + h * 0.09, h * 0.86, h * 0.2], [0.05, 0.02, 0.14, 1], 0.72 * fade)
    this.picture(
      image,
      [(best % columns) * cell, Math.floor(best / columns) * cell, cell, cell],
      [x, y + side * (1 - foot), side, side],
      lean,
      fade,
    )
  }

  private glow(box: Four, tone: Four, alpha: number): void {
    const { gl, programs } = this
    if (!gl || !programs) return
    this.use(gl, programs.glow)
    gl.uniform4f(programs.glow.at('tone'), ...tone)
    quad(gl, programs.glow, box, undefined, alpha)
  }

  /** `box` is the middle of the lower edge, then width and height. */
  private picture(
    image: HTMLImageElement,
    from: Four,
    box: Four,
    angle: number,
    alpha: number,
  ): void {
    const { naturalWidth: w, naturalHeight: h } = image
    const { gl, flat } = this
    if (gl && this.programs) {
      let texture = this.textures.get(image)
      if (!texture) {
        texture = makeTexture(gl)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        this.textures.set(image, texture)
      }
      gl.bindTexture(gl.TEXTURE_2D, texture)
      const part: Four = [from[0] / w, from[1] / h, from[2] / w, from[3] / h]
      this.use(gl, this.programs.picture)
      quad(gl, this.programs.picture, box, part, alpha, angle)
    } else if (flat) {
      const [x, y, width, height] = box
      flat.save()
      flat.globalAlpha = alpha
      flat.translate(x * SIZE, y * SIZE)
      flat.rotate(angle)
      const to: Four = [(-width / 2) * SIZE, -height * SIZE, width * SIZE, height * SIZE]
      flat.drawImage(image, ...from, ...to)
      flat.restore()
    }
  }

  /** Programs that draw the courier also look at the film, to know what stands before him. */
  private use(gl: WebGLRenderingContext, program: Program): void {
    gl.useProgram(program.id)
    gl.uniform1i(program.at('film'), 1)
    gl.uniform1f(program.at('hide'), this.clip ? 1 : 0)
  }

  dispose(): void {
    cancelAnimationFrame(this.raf)
    for (const video of this.videos.values()) {
      video.pause()
      video.removeAttribute('src')
    }
    this.links.forEach((link) => URL.revokeObjectURL(link))
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
