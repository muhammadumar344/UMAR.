import { nextTick } from 'vue'

const words = (root: ParentNode): Map<string, HTMLElement[]> => {
  const found = new Map<string, HTMLElement[]>()
  for (const el of root.querySelectorAll<HTMLElement>('[data-word]')) {
    const key = el.dataset.word ?? ''
    found.set(key, [...(found.get(key) ?? []), el])
  }

  return found
}

/**
 * What the customer says crosses the screen: every word leaves the button it was on
 * and lands on the courier's gate, where the same word has just appeared.
 */
export const fly = async (
  from: ParentNode,
  to: ParentNode,
  change: () => void,
  calm: boolean,
): Promise<void> => {
  const starts = new Map([...words(from)].map(([key, [el]]) => [key, el?.getBoundingClientRect()]))
  change()
  await nextTick()
  if (calm) return
  const landed = words(to)
  const flights = [...starts].map(async ([key, start], i) => {
    const copies = landed.get(key)
    const first = copies?.[0]
    if (!copies || !first || !start) return
    const end = first.getBoundingClientRect()
    if (!end.width || !start.width) return
    const look = getComputedStyle(first)
    const word = document.createElement('span')
    word.textContent = first.textContent
    word.setAttribute('aria-hidden', 'true')
    Object.assign(word.style, {
      position: 'fixed',
      left: `${end.left}px`,
      top: `${end.top}px`,
      zIndex: '60',
      font: look.font,
      letterSpacing: look.letterSpacing,
      lineHeight: look.lineHeight,
      color: look.color,
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      transformOrigin: '0 0',
      willChange: 'transform',
    })
    document.body.append(word)
    copies.forEach((el) => (el.style.visibility = 'hidden'))
    const k = start.height / end.height
    const x = start.left - end.left
    const y = start.top - end.top
    const lift = Math.min(140, 40 + Math.abs(x) * 0.12)
    const at = (dx: number, dy: number, size: number): Keyframe => ({
      transform: `translate(${dx}px, ${dy}px) scale(${size})`,
    })
    try {
      await word.animate([at(x, y, k), at(x * 0.45, y * 0.45 - lift, (k + 1) / 2), at(0, 0, 1)], {
        duration: 820,
        delay: i * 80,
        easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
        fill: 'both',
      }).finished
    } finally {
      word.remove()
      copies.forEach((el) => (el.style.visibility = ''))
    }
  })
  await Promise.all(flights)
}
