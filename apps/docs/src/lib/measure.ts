/**
 * Reads where the parts on screen really are. Nothing here is drawn from a grid:
 * every guide is an edge or a baseline that getBoundingClientRect found.
 */
export interface Box {
  el: Element
  left: number
  right: number
  top: number
  bottom: number
  /** Where the first line of text stands, when the part holds text. */
  base: number | null
}

export interface Guide {
  at: number
  boxes: Box[]
}

const PARTS = '[data-slot], [data-line]'
const HEADER = 56
/** Edges this close look like one edge. Anything more is a real step. */
const SAME = 0.6

let pen: CanvasRenderingContext2D | null = null
const ascents = new Map<string, number>()

/** How much of a line box is above the baseline, for the font the element uses. */
function ascentShare(el: Element) {
  const s = getComputedStyle(el)
  const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
  let share = ascents.get(font)
  if (share === undefined) {
    pen ??= document.createElement('canvas').getContext('2d')
    if (!pen) return 0.8
    pen.font = font
    const m = pen.measureText('x')
    share = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)
    ascents.set(font, share)
  }
  return share
}

function baseline(el: Element) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent?.trim() || !n.parentElement) continue
    range.selectNodeContents(n)
    const line = range.getClientRects()[0]
    if (!line?.width) continue
    return line.top + line.height * ascentShare(n.parentElement)
  }
  return null
}

export function boxOf(el: Element): Box {
  const { left, right, top, bottom } = el.getBoundingClientRect()
  return { el, left, right, top, bottom, base: baseline(el) }
}

export const partAt = (target: Element | null) => target?.closest(PARTS) ?? null

export function collect(): Box[] {
  const main = document.getElementById('main')
  if (!main) return []
  const boxes: Box[] = []
  for (const el of main.querySelectorAll(PARTS)) {
    const r = el.getBoundingClientRect()
    if (r.width < 4 || r.height < 4 || r.bottom < HEADER || r.top > innerHeight) continue
    if (el.closest('[aria-hidden=true]')) continue
    boxes.push(boxOf(el))
  }
  return boxes
}

/** Boxes that share a value. A box and its content count once, as the innermost part on that edge. */
function shared(boxes: Box[], value: (b: Box) => number | null) {
  const guides: Guide[] = []
  for (const b of boxes) {
    const at = value(b)
    if (at === null) continue
    const guide = guides.find((g) => Math.abs(g.at - at) < SAME)
    if (!guide) {
      guides.push({ at, boxes: [b] })
      continue
    }
    // Boxes come in document order, so whatever holds this one is already in the list.
    guide.boxes = guide.boxes.filter((o) => !o.el.contains(b.el))
    guide.boxes.push(b)
  }
  return guides
}

function strongest(guides: Guide[], least: number, most: number, apart: number) {
  const kept: Guide[] = []
  for (const g of guides.sort((a, b) => b.boxes.length - a.boxes.length)) {
    if (g.boxes.length < least || kept.length === most) break
    if (kept.every((k) => Math.abs(k.at - g.at) >= apart)) kept.push(g)
  }
  return kept.sort((a, b) => a.at - b.at)
}

/** The lines that most parts agree on: their left and right edges, and the baselines of their text. */
export function agreements(all: Box[]) {
  // Dots and switches follow the part they sit in, so they get no say.
  const boxes = all.filter((b) => b.right - b.left > 40)
  const edges = [...shared(boxes, (b) => b.left), ...shared(boxes, (b) => b.right)]
  return {
    x: strongest(edges, 3, 7, 20),
    y: strongest(
      shared(boxes, (b) => b.base).filter((g) => {
        const lefts = g.boxes.map((b) => b.left)
        return Math.max(...lefts) - Math.min(...lefts) > 80
      }),
      2,
      4,
      56,
    ),
  }
}

/** Everything that lines up with one part. */
export function matches(one: Box, boxes: Box[]) {
  const others = boxes.filter((b) => b.el !== one.el && !b.el.contains(one.el) && !one.el.contains(b.el))
  const near = (a: number | null, b: number | null) => a !== null && b !== null && Math.abs(a - b) < SAME
  return {
    left: others.filter((b) => near(b.left, one.left)),
    right: others.filter((b) => near(b.right, one.right)),
    base: others.filter((b) => near(b.base, one.base)),
  }
}
