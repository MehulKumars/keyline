import { type Mark, place, round } from './mark.ts'
import type { Palette } from './palette.ts'
import { type Block, drawBlock, drawLine, type Face, fitText, measureText, shapeText, tidy } from './type.ts'

export const layouts = {
  title: 'A big headline on plain paper, with the name at the foot. The safe choice for any page.',
  picture: 'Headline beside a screenshot or photo that runs off the edge. Needs --picture.',
  mark: 'The mark, very large, on a field of the brand colour. For home pages and launches.',
  quote: 'Someone else’s words, set large, with who said them. Needs --by.',
} as const
export type OgLayout = keyof typeof layouts

export interface Picture {
  /** data: address of the image. */
  href: string
  width: number
  height: number
}
export interface OgInput {
  layout: OgLayout
  width: number
  height: number
  name: string
  title: string
  description?: string
  /** Shown bottom right, without https://. */
  site?: string
  by?: { name: string; role?: string }
  picture?: Picture
  mark: Mark
  palette: Palette
  display: Face
  sans: Face
}
export interface OgResult {
  svg: string
  /** Every text block and the room it was given, so tests can prove nothing sticks out. */
  blocks: { block: Block; x: number; y: number; room: { width: number; height: number } }[]
  notes: string[]
}

/** The mark and the name on one line. `x`, `y` is the top left of the mark. */
export function lockup(
  mark: Mark,
  name: string,
  face: Face,
  at: { x: number; y: number; height: number; mark: string; ink: string },
) {
  const aspect = mark.box.width / mark.box.height
  // Wide marks look bigger than square ones at the same height, so they get a little less.
  const h = aspect > 1.3 ? at.height * (1.3 / aspect) ** 0.45 : at.height
  const width = h * aspect
  const size = (at.height * 0.68) / face.font.metrics.cap
  const middle = at.y + at.height / 2
  const text = shapeText(face, name, size)
  const x = at.x + width + at.height * 0.36
  return {
    svg:
      place(mark, { x: at.x, y: middle - h / 2, height: h, color: at.mark }) +
      drawLine(face, name, size, x, middle + (face.font.metrics.cap * size) / 2, at.ink),
    width: x - at.x + text.ink.right - text.ink.left,
    /** Baseline of the name. */
    baseline: middle + (face.font.metrics.cap * size) / 2,
    below: Math.max(0, middle + (face.font.metrics.cap * size) / 2 + text.ink.bottom - (at.y + at.height)),
    above: Math.max(0, at.y - (middle + (face.font.metrics.cap * size) / 2 + text.ink.top)),
  }
}

export function drawOg(input: OgInput): OgResult {
  const { width: W, height: H, palette: c, display, sans, mark } = input
  const square = H / W > 0.8
  const m = square ? 84 : 72
  const title = tidy(input.title)
  const parts: string[] = []
  const blocks: OgResult['blocks'] = []
  const notes: string[] = []
  const text = (
    face: Face,
    value: string,
    at: { x: number; y: number; from?: 'top' | 'bottom'; color: string },
    room: { width: number; height: number; max: number; min: number; lines: number },
  ) => {
    const block = fitText(face, value, room)
    const y = at.from === 'bottom' ? at.y - block.height : at.y
    parts.push(drawBlock(face, block, at.x, y, at.color))
    blocks.push({ block, x: at.x, y, room })
    if (block.cut) notes.push(`${W}x${H}: "${value.slice(0, 40)}…" was too long and got cut`)
    return { ...block, top: y, bottom: y + block.height }
  }
  const field = (color: string) => parts.push(`<rect width="${W}" height="${H}" fill="${color}"/>`)
  const footer = square ? 56 : 46
  const foot = H - m - footer
  /** Name bottom left, web address bottom right when both fit. */
  const signature = (inkColor: string, quiet: string, markColor: string) => {
    if (title === tidy(input.name)) {
      // The headline already says the name, so only the mark signs.
      parts.push(place(mark, { x: m, y: foot, height: footer, color: markColor }))
      if (input.site) {
        const size = square ? 34 : 28
        const w = measureText(sans, input.site, size)
        parts.push(drawLine(sans, input.site, size, W - m - w, H - m, quiet))
      }
      return
    }
    let height = footer
    let sign = lockup(mark, input.name, display, { x: m, y: foot, height, mark: markColor, ink: inkColor })
    if (sign.width > W - 2 * m) {
      height *= (W - 2 * m) / sign.width
      sign = lockup(mark, input.name, display, {
        x: m,
        y: H - m - height,
        height,
        mark: markColor,
        ink: inkColor,
      })
    }
    parts.push(sign.svg)
    if (!input.site) return
    const size = square ? 34 : 28
    const w = measureText(sans, input.site, size)
    if (m + sign.width + 48 + w > W - m) return
    parts.push(drawLine(sans, input.site, size, W - m - w, sign.baseline, quiet))
  }

  if (input.layout === 'title') {
    field(c.paper)
    const room = foot - m - 64
    const words = title.split(' ').length
    const note = input.description ? tidy(input.description) : ''
    const block = text(
      display,
      title,
      { x: m, y: m, color: c.ink },
      {
        width: W - 2 * m,
        height: note ? room * (square ? 0.72 : 0.68) : room,
        max: title === tidy(input.name) ? 320 : words <= 2 ? 200 : square ? 136 : 124,
        min: 46,
        lines: square ? 8 : 5,
      },
    )
    if (note) {
      const y = block.bottom + Math.max(48, block.size * 0.5)
      const left = foot - 56 - y
      if (left > 28)
        text(
          sans,
          note,
          { x: m, y, color: c.quiet },
          { width: Math.min(W - 2 * m, 860), height: left, max: square ? 42 : 34, min: 28, lines: 4 },
        )
    }
    signature(c.ink, c.quiet, c.mark)
  } else if (input.layout === 'picture') {
    if (!input.picture) throw new Error('The picture layout needs a picture. Pass --picture screenshot.png')
    field(c.sunken)
    const column = square ? W - 2 * m : W * 0.42 - m
    const head = lockup(mark, input.name, display, { x: m, y: m, height: 42, mark: c.mark, ink: c.ink })
    const k = Math.min(1, column / head.width)
    parts.push(
      k < 1
        ? lockup(mark, input.name, display, { x: m, y: m, height: 42 * k, mark: c.mark, ink: c.ink }).svg
        : head.svg,
    )
    const block = square
      ? text(
          display,
          title,
          { x: m, y: m + 42 + 56, color: c.ink },
          { width: column, height: 300, max: 96, min: 44, lines: 4 },
        )
      : text(
          display,
          title,
          { x: m, y: H - m, from: 'bottom', color: c.ink },
          { width: column, height: H - 2 * m - 42 - 48, max: 84, min: 38, lines: 7 },
        )
    // Runs off the right and lower edges, so it reads as a window into the product.
    const [x, y] = square ? [m, block.bottom + 72] : [W * 0.47, m]
    const [w, h, r] = [W - x, H - y, 18]
    const edge = `M${round(x)} ${H}V${round(y + r)}a${r} ${r} 0 0 1 ${r}-${r}H${W}V${H}Z`
    const p = input.picture
    // Covers its space. Wide pictures keep their left side, tall ones their top: that is where screens begin.
    const s = Math.max(w / p.width, h / p.height)
    parts.push(
      `<clipPath id="og-window"><path d="${edge}"/></clipPath>` +
        `<path d="${edge}" fill="${c.paper}"/>` +
        `<image href="${p.href}" x="${round(x)}" y="${round(y)}" width="${round(p.width * s)}" height="${round(p.height * s)}" preserveAspectRatio="none" clip-path="url(#og-window)"/>` +
        `<path d="${edge}" fill="none" stroke="${c.line}" stroke-width="2"/>`,
    )
  } else if (input.layout === 'mark') {
    const own = !mark.oneColor
    const [bg, ink] = own ? [c.sunken, c.ink] : [c.brand, c.onBrand]
    field(bg)
    const aspect = mark.box.width / mark.box.height
    const words = title === input.name ? '' : title
    if (square) {
      const height = Math.min((H * 0.72) / Math.max(aspect, 0.8), H * 0.72)
      parts.push(place(mark, { x: W - height * aspect * 0.86, y: -height * 0.1, height, color: ink }))
      const top = height * 0.9 + 64
      const block = words
        ? text(
            display,
            words,
            { x: m, y: H - m, from: 'bottom', color: ink },
            { width: W - 2 * m, height: Math.max(150, H - m - top - 90), max: 76, min: 40, lines: 4 },
          )
        : null
      text(
        display,
        input.name,
        { x: m, y: block ? block.top - 44 : H - m, from: 'bottom', color: ink },
        block
          ? { width: W - 2 * m, height: 40, max: 48, min: 30, lines: 1 }
          : { width: W - 2 * m, height: 190, max: 190, min: 48, lines: 2 },
      )
    } else {
      // Fills the right side and runs off three edges, the way a sign does when you stand close to it.
      const space = W * 0.5
      const height = Math.max(H * 1.25, Math.min(H * 1.5, (space * 0.8) / aspect))
      const x = Math.max(W - space, W - height * aspect * 0.9)
      parts.push(place(mark, { x, y: (H - height) / 2, height, color: ink }))
      const column = x - m - 48
      const block = words
        ? text(
            display,
            words,
            { x: m, y: H - m, from: 'bottom', color: ink },
            { width: column, height: H - 2 * m - 90, max: 76, min: 36, lines: 6 },
          )
        : null
      if (block)
        text(
          display,
          input.name,
          { x: m, y: m, color: ink },
          { width: column, height: 40, max: 48, min: 24, lines: 1 },
        )
      else
        text(
          display,
          input.name,
          { x: m, y: H - m, from: 'bottom', color: ink },
          { width: column, height: H - 2 * m, max: 150, min: 40, lines: 3 },
        )
    }
  } else {
    if (!input.by)
      throw new Error('The quote layout needs --by "Name, role". Only quote people who really said it.')
    field(c.paper)
    const words = title.replace(/^[“”‘’"']+|[“”’"']+$/g, '')
    const by = [input.by.name, input.by.role].filter(Boolean) as string[]
    const bySize = 32
    // The name of the speaker sits between the quote and the signature, close to the quote.
    const room = foot - m - 72 - 52 - by.length * 42
    const probe = fitText(display, `${words}”`, {
      width: W - 2 * m - 60,
      height: room,
      max: square ? 132 : 150,
      min: 36,
      lines: 9,
    })
    // The opening mark hangs in the margin, so the letters line up and not the punctuation.
    const open = shapeText(display, '“', probe.size)
    const hang = open.ink.right - open.ink.left + probe.size * 0.09
    const x = m + hang
    const block = text(
      display,
      `${words}”`,
      { x, y: m, color: c.ink },
      { width: W - x - m, height: room, max: probe.size, min: 36, lines: 9 },
    )
    parts.push(drawLine(display, '“', block.size, m, m + display.font.metrics.cap * block.size, c.mark))
    by.forEach((line, i) => {
      const size = fitText(sans, line, { width: W - x - m, height: 60, max: bySize, min: 22, lines: 1 })
      parts.push(drawBlock(sans, size, x, block.bottom + 52 + i * 42, i ? c.quiet : c.ink))
    })
    signature(c.ink, c.quiet, c.mark)
  }
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`,
    blocks,
    notes,
  }
}
