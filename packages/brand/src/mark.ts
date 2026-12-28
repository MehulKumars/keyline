import { Resvg } from '@resvg/resvg-js'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** A mark, ready to be placed anywhere at any size in any colour. */
export interface Mark {
  /** The artwork. One-colour marks use `currentColor`. */
  body: string
  /** Edges of what is really drawn. Empty space in the file is ignored. */
  box: Box
  /** Distance from the middle of the box to the farthest drawn point. Decides what fits in a circle. */
  reach: number
  /** One-colour marks take any colour. Others keep their own. */
  oneColor: boolean
}

const ROOT_ONLY =
  /^(xmlns(:\w+)?|width|height|viewBox|version|id|class|role|aria-[\w-]+|focusable|x|y|preserveAspectRatio)$/
const PAINT = /((?:fill|stroke|stop-color|color)\s*[=:]\s*["']?\s*)(#[0-9a-f]{3,8}|[a-z]+\([^)]*\)|[a-z]+)/gi
const MASKS = /<mask\b[\s\S]*?<\/mask>/gi
const NOT_COLOR = /^(none|transparent|inherit|currentcolor|context-fill|context-stroke|url\()/i

export const wrap = (box: Box, body: string, attributes = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[box.x, box.y, box.width, box.height].map(round).join(' ')}"${attributes}>${body}</svg>`

export const round = (v: number) => Math.round(v * 1000) / 1000

/** Takes any SVG and works out its real edges and whether it is one colour. */
export function readMark(svg: string): Mark {
  const clean = svg
    .replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->|<(title|desc|metadata)[\s\S]*?<\/\1>/gi, '')
    .trim()
  const root = clean.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i)
  if (!root) throw new Error('The mark is not an SVG file.')
  if (/<(script|foreignObject)\b/i.test(clean))
    throw new Error('The mark has a script or HTML inside. Export it as plain shapes.')
  if (/<text\b/i.test(clean))
    throw new Error('The mark has live text inside. Turn the text into outlines first.')
  const attributes = [...(root[1] as string).matchAll(/([\w:-]+)\s*=\s*("[^"]*"|'[^']*')/g)]
  const view = attributes.find((a) => a[1] === 'viewBox')?.[2]?.slice(1, -1)
  const size = (name: string) =>
    Number.parseFloat(attributes.find((a) => a[1] === name)?.[2]?.slice(1, -1) ?? '')
  const [x, y, width, height] = view
    ?.trim()
    .split(/[\s,]+/)
    .map(Number) ?? [0, 0, size('width'), size('height')]
  if (![x, y, width, height].every((n) => Number.isFinite(n)) || !width || !height)
    throw new Error('The mark needs a viewBox.')

  const kept = attributes.filter((a) => !ROOT_ONLY.test(a[1] as string)).map((a) => a[0])
  let body = (root[2] as string).trim()
  if (kept.length) body = `<g ${kept.join(' ')}>${body}</g>`
  // Black and white inside a mask mean hide and show, so masks are left alone.
  const [masks, rest] = [body.match(MASKS) ?? [], body.replace(MASKS, '<mask/>')]
  const colors = new Set(
    [...rest.matchAll(PAINT)].map((m) => (m[2] as string).toLowerCase()).filter((c) => !NOT_COLOR.test(c)),
  )
  const oneColor = colors.size <= 1 && !/<(linearGradient|radialGradient|image|pattern)\b/i.test(rest)
  if (oneColor) {
    let next = 0
    const painted = rest
      .replace(PAINT, (all, before, value) => (NOT_COLOR.test(value) ? all : `${before}currentColor`))
      .replace(/<mask\/>/g, () => masks[next++] as string)
    body = `<g fill="currentColor">${painted}</g>`
  }
  return measure(body, { x, y, width, height } as Box, oneColor)
}

/** Finds the drawn edges by drawing the mark and looking at the pixels, which works for any artwork. */
export function measure(body: string, view: Box, oneColor: boolean): Mark {
  const scale = 768 / Math.max(view.width, view.height)
  const image = new Resvg(wrap(view, body, ' color="#000"'), {
    fitTo: { mode: 'zoom', value: scale },
  }).render()
  const { pixels, width: w, height: h } = image
  const solid = (px: number, py: number) => (pixels[(py * w + px) * 4 + 3] as number) > 24
  let [left, top, right, bottom] = [w, h, -1, -1]
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (!solid(px, py)) continue
      left = Math.min(left, px)
      right = Math.max(right, px)
      top = Math.min(top, py)
      bottom = Math.max(bottom, py)
    }
  }
  if (right < 0) throw new Error('The mark is empty: nothing is drawn inside its viewBox.')
  const [cx, cy] = [(left + right + 1) / 2, (top + bottom + 1) / 2]
  let reach = 0
  for (let py = top; py <= bottom; py++)
    for (let px = left; px <= right; px++)
      if (solid(px, py))
        reach = Math.max(reach, Math.hypot(Math.abs(px + 0.5 - cx) + 0.5, Math.abs(py + 0.5 - cy) + 0.5))
  return {
    body,
    oneColor,
    reach: reach / scale,
    box: {
      x: view.x + left / scale,
      y: view.y + top / scale,
      width: (right - left + 1) / scale,
      height: (bottom - top + 1) / scale,
    },
  }
}

/** Draws the mark so its drawn edges fill `width` by `height` from `x`, `y`. */
export function place(mark: Mark, at: { x: number; y: number; height: number; color: string }) {
  const k = at.height / mark.box.height
  return `<g color="${at.color}" transform="translate(${round(at.x - mark.box.x * k)} ${round(at.y - mark.box.y * k)}) scale(${Math.round(k * 1e5) / 1e5})">${mark.body}</g>`
}

/** Draws the mark in the middle of a square. */
export function centre(mark: Mark, size: number, height: number, color: string) {
  const width = (mark.box.width / mark.box.height) * height
  return place(mark, { x: (size - width) / 2, y: (size - height) / 2, height, color })
}
