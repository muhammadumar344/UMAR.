import { ref, shallowRef } from 'vue'
import sheet from './goods.json'
import goodsUrl from './img/goods.webp'
import { sum } from './money.ts'
import { PRODUCTS } from './products.ts'

interface Cell {
  x: number
  y: number
  w: number
  h: number
  left: number
  top: number
}
type Picture = HTMLCanvasElement

/** One look of a product, drawn at the size of the shelf. `left` and `top` are from its foot. */
export interface Look {
  item: Picture
  /** Paper cut-out for pieces already sold. */
  ghost: Picture
  /** Outline for pieces somebody wanted in vain. */
  outline: Picture
  /** The shape with a margin, used to cut a gap around neighbours. */
  cut: Picture
  left: number
  top: number
  /** Extra border around `ghost`, `outline` and `cut`. */
  pad: number
  width: number
}
export interface Goods {
  looks: Look[]
  shade: { picture: Picture; left: number; top: number }
  tag: Picture
}

const GHOST = '#ffffff'
const LACK = '#ff3517'
const INK = '#12281a'
const LABEL = '#ffee2b'

const canvas = (w: number, h: number): [Picture, CanvasRenderingContext2D] => {
  const picture = document.createElement('canvas')
  picture.width = Math.max(1, Math.ceil(w))
  picture.height = Math.max(1, Math.ceil(h))
  const context = picture.getContext('2d')
  if (!context) throw new Error('No 2D canvas')

  return [picture, context]
}

/** The outline of a price label: straight sides, wavy top and bottom. */
export const traceLabel = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  wave: number,
): void => {
  const turns = Math.max(3, Math.round(w / (h * 0.42)))
  const at = (i: number): number => wave * Math.sin((i / 60) * Math.PI * 2 * turns)

  context.beginPath()
  for (let i = 0; i <= 60; i++) context.lineTo(x + (w * i) / 60, y + wave + at(i))
  for (let i = 60; i >= 0; i--) context.lineTo(x + (w * i) / 60, y + h - wave + at(i))
  context.closePath()
}

const tint = (source: Picture, color: string): Picture => {
  const [picture, context] = canvas(source.width, source.height)
  context.drawImage(source, 0, 0)
  context.globalCompositeOperation = 'source-in'
  context.fillStyle = color
  context.fillRect(0, 0, picture.width, picture.height)

  return picture
}

const grow = (source: Picture, by: number, pad: number): Picture => {
  const [picture, context] = canvas(source.width + 2 * pad, source.height + 2 * pad)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    context.drawImage(source, pad + by * Math.cos(a), pad + by * Math.sin(a))
  }
  context.drawImage(source, pad, pad)

  return picture
}

const priceTag = (text: string, scale: number): Picture => {
  const size = 13 * scale
  const font = `800 ${size}px 'Recursive Variable', sans-serif`
  const [, probe] = canvas(1, 1)
  probe.font = font
  const w = probe.measureText(text).width + 14 * scale
  const h = 23 * scale
  const [picture, context] = canvas(w, h)
  context.fillStyle = LABEL
  traceLabel(context, 0, 0, picture.width, picture.height, 1.5 * scale)
  context.fill()
  context.fillStyle = INK
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, picture.width / 2, picture.height / 2 + scale)

  return picture
}

const source = shallowRef<HTMLImageElement>()
export const isReady = ref(false)

export const loadGoods = async (): Promise<void> => {
  const image = new Image()
  image.src = goodsUrl
  try {
    await Promise.all([
      image.decode(),
      document.fonts.load("800 13px 'Recursive Variable'", '0123'),
    ])
  } catch {
    // The shelf stays empty, but the names, numbers and buttons on it still work.
    return
  }
  source.value = image
  isReady.value = true
}

/** All products drawn for shelves of this height, in device pixels. */
export const drawGoods = (laneHeight: number, dpr: number): Map<string, Goods> => {
  const image = source.value
  const goods = new Map<string, Goods>()
  if (!image) return goods

  const unit = (laneHeight / 1.6) * dpr
  const scale = unit / sheet.unit
  const pad = Math.ceil(4 * dpr)
  const cells = sheet.goods as Record<string, { item: Cell[]; shade: Cell }>

  const cutOut = (cell: Cell): Picture => {
    const [picture, context] = canvas(cell.w * scale, cell.h * scale)
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, cell.x, cell.y, cell.w, cell.h, 0, 0, picture.width, picture.height)

    return picture
  }

  for (const product of PRODUCTS) {
    const cell = cells[product.id]
    if (!cell) continue

    goods.set(product.id, {
      looks: cell.item.map((c) => {
        const item = cutOut(c)
        const shape = tint(item, GHOST)
        const cut = grow(shape, 2 * dpr, pad)
        const [ghost, ghostContext] = canvas(cut.width, cut.height)
        ghostContext.drawImage(shape, pad, pad)
        const outline = tint(grow(shape, 2.4 * dpr, pad), LACK)
        const hole = outline.getContext('2d')
        if (hole) {
          hole.globalCompositeOperation = 'destination-out'
          hole.drawImage(shape, pad, pad)
          hole.drawImage(shape, pad, pad)
        }

        return {
          item,
          ghost,
          outline,
          cut,
          pad,
          left: c.left * unit,
          top: c.top * unit,
          width: item.width,
        }
      }),
      shade: {
        picture: cutOut(cell.shade),
        left: cell.shade.left * unit,
        top: cell.shade.top * unit,
      },
      tag: priceTag(`+${sum(product.price)}`, dpr),
    })
  }

  return goods
}
