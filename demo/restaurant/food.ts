import type { Food } from './schedule'

/** One SVG element, kept as data so the template can draw it. */
export interface Shape {
  tag: 'circle' | 'ellipse' | 'path' | 'rect'
  attrs: Record<string, string | number>
}

const circle = (cx: number, cy: number, r: number, fill: string, extra = {}): Shape => ({
  tag: 'circle',
  attrs: { cx, cy, r, fill, ...extra },
})

const ellipse = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  angle = 0,
): Shape => ({
  tag: 'ellipse',
  attrs: { cx, cy, rx, ry, fill, transform: `rotate(${angle} ${cx} ${cy})` },
})

const line = (d: string, stroke: string, width: number): Shape => ({
  tag: 'path',
  attrs: { d, stroke, 'stroke-width': width, fill: 'none', 'stroke-linecap': 'round' },
})

const block = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  angle = 0,
  rx = 3,
): Shape => ({
  tag: 'rect',
  attrs: {
    x: x - w / 2,
    y: y - h / 2,
    width: w,
    height: h,
    rx,
    fill,
    transform: `rotate(${angle} ${x} ${y})`,
  },
})

/** Small seeded generator: the same dish is drawn the same way every time. */
const random = (seed: number): (() => number) => {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const scatter = (
  count: number,
  radius: number,
  seed: number,
  draw: (x: number, y: number, angle: number, pick: number) => Shape,
): Shape[] => {
  const next = random(seed)
  return Array.from({ length: count }, () => {
    const angle = next() * Math.PI * 2
    const distance = Math.sqrt(next()) * radius
    return draw(
      100 + Math.cos(angle) * distance,
      100 + Math.sin(angle) * distance,
      next() * 180,
      next(),
    )
  })
}

const herbs = (count: number, radius: number, seed: number): Shape[] =>
  scatter(count, radius, seed, (x, y, angle) => ellipse(x, y, 3.4, 1.5, '#4f7a2c', angle))

const onionRing = (x: number, y: number, r: number): Shape =>
  circle(x, y, r, 'none', { stroke: '#f1dbe6', 'stroke-width': 2.6 })

const skewer = (meat: string, dark: string, fat: string | null): Shape[] => {
  const shapes: Shape[] = []
  for (const [row, shift] of [-17, 17].entries()) {
    const at = (t: number): [number, number] => [
      100 + t * 0.94 + shift * 0.34,
      100 - t * 0.34 + shift * 0.94,
    ]
    const [x1, y1] = at(-82)
    const [x2, y2] = at(70)
    shapes.push(line(`M${x1} ${y1}L${x2} ${y2}`, '#9a9a94', 2.6))
    for (let i = 0; i < 5; i += 1) {
      const [x, y] = at(-46 + i * 23 + row * 3)
      const isFat = fat !== null && i % 2 === 1
      shapes.push(
        block(x, y, isFat ? 13 : 20, 21, isFat ? fat : i % 2 ? dark : meat, -20 + (i % 3) * 5, 6),
      )
      if (!isFat) shapes.push(line(`M${x - 5} ${y - 4}l9 4`, dark, 2.4))
    }
  }
  return [
    ...shapes,
    onionRing(58, 62, 9),
    onionRing(70, 54, 7),
    onionRing(140, 142, 9),
    ...herbs(9, 52, 77),
  ]
}

export const food: Record<Food, Shape[]> = {
  osh: [
    circle(100, 100, 58, '#d08f2c'),
    circle(98, 97, 50, '#e2a83f'),
    ...scatter(190, 54, 11, (x, y, angle, pick) =>
      ellipse(x, y, 4.6, 1.5, pick > 0.5 ? '#f3cd7a' : '#eab650', angle),
    ),
    ...scatter(34, 48, 29, (x, y, angle, pick) =>
      block(x, y, 15, 3.4, pick > 0.4 ? '#e8811c' : '#f2b632', angle, 1.5),
    ),
    ...scatter(9, 34, 53, (x, y, angle) => block(x, y, 17, 13, '#6d3a1d', angle, 4)),
    ...scatter(9, 34, 53, (x, y, angle) => block(x - 1.5, y - 2, 10, 6, '#8d5230', angle, 3)),
    circle(112, 86, 12, '#f4ead2'),
    line('M112 75v22M104 79l16 14M120 79l-16 14', '#d9c59d', 1.6),
  ],
  cream: [
    circle(78, 88, 37, '#f7f3e4', { stroke: '#1f3f97', 'stroke-width': 2.5 }),
    circle(78, 88, 29, '#fffdf2'),
    line('M62 90c4-14 26-16 28-2 1 10-14 12-16 4', '#dc9a1f', 5),
    circle(126, 122, 34, '#c9873a'),
    circle(126, 122, 30, '#dfa455'),
    circle(126, 122, 15, '#cf9143'),
    ...Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2
      return circle(126 + Math.cos(angle) * 10, 122 + Math.sin(angle) * 10, 1.4, '#8a5420')
    }),
    ...scatter(10, 52, 91, (x, y, angle) =>
      ellipse(x * 0.5 + 76, y * 0.5 + 72, 2, 1.1, '#fff4d8', angle),
    ),
  ],
  soup: [
    circle(100, 100, 57, '#b9731f'),
    circle(100, 100, 52, '#d8952f'),
    ...scatter(16, 44, 17, (x, y, _angle, pick) =>
      circle(x, y, 2 + pick * 4, '#edbd5b', { opacity: 0.8 }),
    ),
    block(84, 92, 34, 24, '#7a4322', 18, 6),
    block(82, 89, 24, 10, '#96603a', 18, 5),
    circle(122, 82, 13, '#ec8a22'),
    circle(122, 82, 6, '#f4ab4c'),
    circle(116, 124, 11, '#ec8a22'),
    circle(116, 124, 5, '#f4ab4c'),
    ...scatter(8, 38, 61, (x, y) => circle(x, y, 4.6, '#efd49a')),
    ...herbs(20, 44, 41),
  ],
  egg: [
    {
      tag: 'path',
      attrs: {
        d: 'M56 74c12-26 46-30 66-16 24 0 34 26 26 46 2 26-22 42-44 36-24 12-52 0-52-26-12-12-10-32 4-40Z',
        fill: '#fffdf4',
      },
    },
    ...(
      [
        [82, 84],
        [118, 90],
        [96, 122],
      ] as const
    ).flatMap(([x, y]) => [
      circle(x, y, 13, '#ee9d1b'),
      ellipse(x - 4, y - 4, 4, 2.6, '#f9c865', -30),
    ]),
    ...scatter(9, 50, 23, (x, y, angle) => block(x, y, 12, 8, '#cf3a22', angle, 3)),
    ...herbs(18, 48, 71),
  ],
  salad: [
    ...(
      [
        [76, 78],
        [116, 72],
        [136, 108],
        [104, 112],
        [70, 118],
        [104, 144],
      ] as const
    ).flatMap(([x, y], i) => [
      circle(x, y, 23, '#c8321f'),
      circle(x, y, 19, '#e2543a'),
      ...[0, 1, 2].map((j) => {
        const angle = (j / 3) * Math.PI * 2 + i
        return ellipse(
          x + Math.cos(angle) * 9,
          y + Math.sin(angle) * 9,
          5.5,
          3.6,
          '#f5a27c',
          (angle * 180) / Math.PI,
        )
      }),
    ]),
    onionRing(94, 92, 13),
    onionRing(122, 128, 12),
    onionRing(84, 136, 10),
    onionRing(134, 86, 9),
    ...herbs(20, 50, 37),
  ],
  halva: [
    ...(
      [
        [78, 82, 12],
        [118, 78, -8],
        [98, 112, 4],
        [138, 112, 16],
        [66, 122, -14],
        [112, 146, 10],
      ] as const
    ).flatMap(([x, y, angle], i) => [
      block(x + 2, y + 4, 36, 27, '#a8763a', angle, 3),
      block(x, y, 36, 27, '#dcb577', angle, 3),
      ...scatter(7, 11, 13 + i, (dx, dy, turn) =>
        ellipse(x + dx - 100, y + dy - 100, 3.4, 1.9, '#8f5c28', turn),
      ),
    ]),
  ],
  nuts: [
    ...scatter(16, 26, 19, (x, y, angle) =>
      ellipse(x - 24, y - 20, 11, 8.5, angle > 90 ? '#e98f2b' : '#f0a94a', angle),
    ),
    ...scatter(26, 24, 43, (x, y, angle) =>
      ellipse(x + 26, y - 14, 5.5, 3.6, angle > 90 ? '#4a2230' : '#6a3040', angle),
    ),
    ...scatter(18, 26, 67, (x, y, angle) =>
      ellipse(x + 2, y + 28, 9, 5, angle > 90 ? '#a4683a' : '#bd8150', angle),
    ),
  ],
  melon: [
    ...[0, 1, 2, 3].flatMap((i): Shape[] => {
      const y = 58 + i * 25
      return [
        { tag: 'path', attrs: { d: `M48 ${y}q52 40 104 0q-14 34-52 34t-52-34Z`, fill: '#b9b04a' } },
        {
          tag: 'path',
          attrs: {
            d: `M52 ${y - 1}q48 36 96 0q-14 27-48 27t-48-27Z`,
            fill: i % 2 ? '#f6dc93' : '#fbe7ab',
          },
        },
      ]
    }),
  ],
  skewer: skewer('#8a4a26', '#5e2e16', null),
  liver: skewer('#6a2f22', '#4a1e17', '#f3e3c4'),
  lamb: [
    line('M44 134l34-22', '#f2e7cf', 11),
    circle(43, 130, 7.5, '#f2e7cf'),
    circle(48, 138, 7.5, '#f2e7cf'),
    {
      tag: 'path',
      attrs: {
        d: 'M68 112c-6-26 18-52 48-50 28 2 42 26 34 50-6 22-28 34-48 30-18 0-30-12-34-30Z',
        fill: '#6b3216',
      },
    },
    {
      tag: 'path',
      attrs: {
        d: 'M76 106c-2-20 18-38 42-36 20 2 30 18 24 36-6 14-20 22-36 20-16 0-26-8-30-20Z',
        fill: '#95522a',
      },
    },
    line('M90 88q18-10 34 0M88 104q22-10 46 0M98 118q14-6 30 0', '#6b3216', 3),
    line('M118 150q22-4 40-26', '#4f7a2c', 2.4),
    ...Array.from({ length: 9 }, (_, i) => {
      const x = 120 + i * 4.4
      const y = 150 - i * i * 0.33
      return line(`M${x} ${y}l-3-9M${x} ${y}l6 7`, '#4f7a2c', 2.2)
    }),
    onionRing(70, 70, 10),
    onionRing(80, 60, 8),
  ],
}
