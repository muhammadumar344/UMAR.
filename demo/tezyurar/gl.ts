/** The few lines of WebGL that the ride and the map share: flat pictures drawn as rectangles. */

export type Four = [number, number, number, number]

const VERTEX = `
attribute vec2 p; uniform vec4 box; uniform vec2 turn; uniform vec4 part; varying vec2 uv; varying vec2 at;
void main() {
  vec2 q = (p - vec2(.5, 1.)) * box.zw;
  q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x) + box.xy;
  uv = part.xy + p * part.zw;
  at = q;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`

export interface Program {
  id: WebGLProgram
  at: (name: string) => WebGLUniformLocation | null
}

export const compile = (gl: WebGLRenderingContext, fragment: string): Program => {
  const id = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('No shader')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(id, shader)
  }
  gl.bindAttribLocation(id, 0, 'p')
  gl.linkProgram(id)
  const known = new Map<string, WebGLUniformLocation | null>()

  return {
    id,
    at: (name) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(id, name))

      return known.get(name) ?? null
    },
  }
}

export const makeTexture = (gl: WebGLRenderingContext): WebGLTexture => {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ] as const)
    gl.texParameteri(gl.TEXTURE_2D, key, value)

  return texture
}

/** A context that is ready to draw rectangles, or null where WebGL is missing. */
export const openGl = (canvas: HTMLCanvasElement): WebGLRenderingContext | null => {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true })
  if (!gl) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.viewport(0, 0, canvas.width, canvas.height)

  return gl
}

/**
 * Draws one rectangle. `box` is the middle of its lower edge, then width and height, all in parts
 * of the canvas; `part` is the piece of the texture that goes there.
 */
export const quad = (
  gl: WebGLRenderingContext,
  program: Program,
  box: Four,
  part: Four = [0, 0, 1, 1],
  alpha = 1,
  angle = 0,
): void => {
  gl.uniform4f(program.at('box'), ...box)
  gl.uniform2f(program.at('turn'), Math.cos(angle), Math.sin(angle))
  gl.uniform4f(program.at('part'), ...part)
  gl.uniform1f(program.at('alpha'), alpha)
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
}

export const loadImage = async (url: string): Promise<HTMLImageElement> => {
  const image = new Image()
  image.src = url
  await image.decode()

  return image
}
