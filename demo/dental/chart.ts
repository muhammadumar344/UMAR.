import { toothKind, toothName, type ToothKind } from './logic'

const NS = 'http://www.w3.org/2000/svg'

/** Viewer's left to right. The patient faces you, so their right is your left. */
const upper = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28]
const lower = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]

/** Width along the gum and depth across it. */
const sizes: Record<ToothKind, [number, number]> = {
  incisor: [44, 34],
  canine: [42, 42],
  premolar: [40, 50],
  molar: [58, 60],
  wisdom: [48, 52],
}

const sizeOf = (tooth: number): [number, number] => {
  const [width, depth] = sizes[toothKind(tooth)]
  // Lower front teeth are noticeably narrower than upper ones.
  const isLowerIncisor = tooth > 30 && toothKind(tooth) === 'incisor'
  if (isLowerIncisor) return [35, 32]
  // Lateral incisors are smaller than the central pair.
  return tooth % 10 === 2 ? [width - 8, depth - 3] : [width, depth]
}

interface Placed {
  tooth: number
  x: number
  y: number
  angle: number
  width: number
  depth: number
}

/** Walks a half-ellipse by arc length so neighbouring teeth touch, whatever their width. */
const place = (teeth: number[], cy: number, direction: 1 | -1): Placed[] => {
  const cx = 320
  const rx = 226
  const ry = 262
  const steps = 1200
  const points: { x: number; y: number; at: number }[] = []
  let length = 0

  for (let i = 0; i <= steps; i += 1) {
    const t = Math.PI * (1 - i / steps)
    const x = cx + rx * Math.cos(t)
    const y = cy - direction * ry * Math.pow(Math.sin(t), 0.86)
    const previous = points[i - 1]
    if (previous) length += Math.hypot(x - previous.x, y - previous.y)
    points.push({ x, y, at: length })
  }

  const total = teeth.reduce((sum, tooth) => sum + sizeOf(tooth)[0], 0)
  const scale = length / total
  let cursor = 0

  return teeth.map((tooth) => {
    const [width, depth] = sizeOf(tooth)
    const middle = cursor + (width * scale) / 2
    cursor += width * scale

    const index = Math.max(
      1,
      points.findIndex((point) => point.at >= middle),
    )
    const here = points[index] ?? { x: cx, y: cy, at: 0 }
    const before = points[Math.max(0, index - 6)] ?? here
    const after = points[Math.min(steps, index + 6)] ?? here

    return {
      tooth,
      x: here.x,
      y: here.y,
      angle: (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI,
      width: width * scale - 3,
      depth,
    }
  })
}

/** A rounded crown. Molars get four soft cusps, front teeth stay plain. */
const crown = (width: number, depth: number, kind: ToothKind, scale = 1): string => {
  const isBack = kind === 'molar' || kind === 'wisdom'
  const power = kind === 'canine' ? 2.2 : isBack ? 3.2 : 2.8
  const cusp = isBack ? 0.05 : 0
  const points: string[] = []

  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    const lobe = scale * (1 - cusp * Math.cos(4 * a))
    const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / power) * (width / 2) * lobe
    const y = Math.sign(s) * Math.pow(Math.abs(s), 2 / power) * (depth / 2) * lobe
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }

  return `M${points.join('L')}Z`
}

const grooves = (width: number, depth: number, kind: ToothKind): string => {
  const w = width * 0.26
  const d = depth * 0.26
  if (kind === 'molar' || kind === 'wisdom') {
    return `M${-w} ${d * 0.2}Q${-w / 3} ${-d * 0.5} 0 0T${w} ${-d * 0.2}M${d * 0.15} ${-d}Q${-d * 0.4} ${-d / 3} 0 0T${-d * 0.15} ${d}`
  }
  if (kind === 'premolar') return `M${-w} 0Q0 ${d * 0.55} ${w} 0`
  return ''
}

const element = <K extends keyof SVGElementTagNameMap>(
  name: K,
  attributes: Record<string, string | number>,
): SVGElementTagNameMap[K] => {
  const node = document.createElementNS(NS, name)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value))
  return node
}

const gumPath = (cy: number, direction: 1 | -1): string => {
  const points: string[] = []
  for (let i = 0; i <= 60; i += 1) {
    const t = Math.PI * (1 - i / 60)
    points.push(
      `${(320 + 226 * Math.cos(t)).toFixed(1)} ${(cy - direction * 262 * Math.pow(Math.sin(t), 0.86)).toFixed(1)}`,
    )
  }
  return `M${points.join('L')}`
}

export interface Chart {
  select: (tooth: number | null) => void
}

/** Draws the 32 teeth and reports which one was picked, by pointer or keyboard. */
export const drawChart = (svg: SVGSVGElement, onPick: (tooth: number) => void): Chart => {
  svg.append(
    element('rect', { x: 142, y: 96, width: 356, height: 508, rx: 178, class: 'cavity' }),
    element('path', {
      d: 'M212 494c0-66 40-104 108-104s108 38 108 104c0 54-44 82-108 82s-108-28-108-82Z',
      class: 'tongue',
    }),
    element('path', { d: gumPath(322, 1), class: 'gum' }),
    element('path', { d: gumPath(378, -1), class: 'gum' }),
  )

  const order = [...upper, ...lower]
  const nodes = new Map<number, SVGGElement>()

  for (const spot of [...place(upper, 322, 1), ...place(lower, 378, -1)]) {
    const kind = toothKind(spot.tooth)
    const group = element('g', {
      class: 'tooth',
      transform: `translate(${spot.x.toFixed(1)} ${spot.y.toFixed(1)}) rotate(${spot.angle.toFixed(1)})`,
      role: 'radio',
      'aria-checked': 'false',
      'aria-label': `${spot.tooth}. ${toothName(spot.tooth)}`,
      tabindex: -1,
    })
    group.append(
      element('path', { d: crown(spot.width, spot.depth, kind), class: 'enamel' }),
      element('path', { d: crown(spot.width, spot.depth, kind, 0.8), class: 'shine' }),
      element('path', { d: grooves(spot.width, spot.depth, kind), class: 'groove' }),
    )
    group.addEventListener('click', () => onPick(spot.tooth))
    nodes.set(spot.tooth, group)
    svg.append(group)
  }

  const focusable = (tooth: number): void => {
    nodes.forEach((node, key) => node.setAttribute('tabindex', key === tooth ? '0' : '-1'))
  }
  focusable(11)

  svg.addEventListener('keydown', (event) => {
    const current = order.find((tooth) => nodes.get(tooth) === document.activeElement)
    if (current === undefined) return

    const index = order.indexOf(current)
    // Left and right walk along a jaw, up and down cross to the other one.
    const target: Record<string, number> = {
      ArrowRight: (index + 1) % 32,
      ArrowLeft: (index + 31) % 32,
      ArrowDown: (index + 16) % 32,
      ArrowUp: (index + 16) % 32,
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onPick(current)
      return
    }

    const next = target[event.key]
    if (next === undefined) return
    event.preventDefault()
    const tooth = order[next] ?? 11
    focusable(tooth)
    nodes.get(tooth)?.focus()
  })

  return {
    select: (tooth) => {
      nodes.forEach((node, key) => node.setAttribute('aria-checked', String(key === tooth)))
      if (tooth !== null) focusable(tooth)
    },
  }
}
