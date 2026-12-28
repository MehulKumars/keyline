import type { TextShape } from './font.ts'
import { type Mark, measure, round } from './mark.ts'
import type { Face } from './type.ts'

/**
 * Marks made from a name, for projects that have no mark yet. Each one is a single idea about the
 * letter itself, in one colour, and heavy enough for a browser tab.
 */
export const styles = {
  counter: 'The letter crosses from positive to negative where a solid block begins.',
  bleed: 'An oversized letter cut out of a disc and running off its edge.',
  stencil: 'The letter cut by two slanted gaps, as if sprayed through a stencil.',
  pair: 'Two letters, the second standing in front of the first with a clean gap.',
  point: 'A small letter and a full stop as heavy as its strokes.',
  rise: 'The letter stands in the ground: a heavy line cuts its foot level.',
} as const
export type MonogramStyle = keyof typeof styles

/** "Boardlift" gives B and o, "Platform Zero" gives P and Z. */
export function initials(name: string): [string, string] {
  const words = name.match(/[\p{L}\p{N}]+/gu) ?? []
  const first = words[0] ?? name.trim()
  const chars = [...first]
  const a = (chars[0] ?? '?').toUpperCase()
  const b = words[1] ? ([...words[1]][0] as string).toUpperCase() : (chars[1] ?? a).toLowerCase()
  return [a, b]
}

export function monogram(name: string, face: Face, style: MonogramStyle = 'counter'): Mark {
  const [a, b] = initials(name)
  const wght = Math.min(800, (face.settings.wght ?? 600) + 130)
  const cap = face.font.metrics.cap
  /** A letter whose capitals are `height` tall, with its drawn edge at 0, 0. */
  const letter = (char: string, height: number) => {
    const s = face.font.shape(char, height / cap, { ...face.settings, wght })
    return { ...s, w: s.ink.right - s.ink.left, h: s.ink.bottom - s.ink.top }
  }
  const put = (s: TextShape, left: number, top: number, more = '') =>
    `<path${more} transform="translate(${round(left - s.ink.left)} ${round(top - s.ink.top)})" d="${s.path}"/>`
  const id = `${style}-${[...`${a}${b}`].map((c) => (c.codePointAt(0) as number).toString(36)).join('')}`
  const area = '<rect x="-100" y="-100" width="600" height="400"'
  const stem = (height: number) => {
    const dot = letter('.', height)
    return dot.w
  }
  const done = (body: string) =>
    measure(`<g fill="currentColor">${body}</g>`, { x: -20, y: -20, width: 320, height: 160 }, true)

  if (style === 'counter') {
    const l = letter(a, 74)
    const half = Math.max(48, l.w / 2 + 11)
    const [left, top] = [half - l.w / 2, (96 - l.h) / 2]
    return done(
      `<clipPath id="${id}-a"><rect width="${round(half)}" height="96"/></clipPath>` +
        `<mask id="${id}-b" maskUnits="userSpaceOnUse" x="0" y="0" width="${round(half * 2)}" height="96">${area} fill="#fff"/>${put(l, left, top, ' fill="#000"')}</mask>` +
        `<g clip-path="url(#${id}-a)">${put(l, left, top)}</g>` +
        `<rect x="${round(half)}" width="${round(half)}" height="96" mask="url(#${id}-b)"/>`,
    )
  }
  if (style === 'bleed') {
    const l = letter(a, 62)
    // Only the right side runs off. Losing the foot as well would turn an E into an F.
    const left = 91 - l.w
    return done(
      `<mask id="${id}-a" maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96">${area} fill="#fff"/>${put(l, left, 48 - l.h / 2, ' fill="#000"')}</mask>` +
        `<circle cx="48" cy="48" r="48" mask="url(#${id}-a)"/>`,
    )
  }
  if (style === 'stencil') {
    const l = letter(a, 92)
    const [cx, cy, gap] = [l.w / 2, l.h / 2, Math.max(5.5, stem(92) * 0.3)]
    const cut = (dx: number) =>
      `<path d="M${round(cx + dx - 60)} ${round(cy + 104)}L${round(cx + dx + 60)} ${round(cy - 104)}" stroke="#000" stroke-width="${round(gap)}"/>`
    const step = Math.max(l.w * 0.23, 15)
    return done(
      `<mask id="${id}-a" maskUnits="userSpaceOnUse" x="-10" y="-10" width="300" height="140">${area} fill="#fff"/>${cut(-step)}${cut(step)}</mask>` +
        `<g mask="url(#${id}-a)">${put(l, 0, 0)}</g>`,
    )
  }
  if (style === 'pair') {
    const [one, two] = [letter(a, 74), letter(b, 74)]
    const gap = 6
    const [x, y] = [one.w * 0.62, 96 - two.h]
    // Keeps slivers of the first letter from showing inside open shapes such as "r" and "G".
    const front = `<rect x="${round(x + two.w / 2)}" y="${round(y - gap)}" width="200" height="200"/>`
    return done(
      `<mask id="${id}-a" maskUnits="userSpaceOnUse" x="-10" y="-10" width="300" height="130">${area} fill="#fff"/>${put(two, x, y, ` fill="#000" stroke="#000" stroke-width="${gap * 2}" stroke-linejoin="round"`)}${front}</mask>` +
        `<g mask="url(#${id}-a)">${put(one, 0, 0)}</g>${put(two, x, y)}`,
    )
  }
  if (style === 'point') {
    const l = letter(a.toLowerCase(), 104)
    const dot = stem(104) * 1.12
    // The baseline is 0 in the letter's own drawing, so the dot sits on it even next to a "g".
    const base = -l.ink.top
    return done(
      `${put(l, 0, 0)}<rect x="${round(l.w + dot * 0.42)}" y="${round(base - dot)}" width="${round(dot)}" height="${round(dot)}"/>`,
    )
  }
  const l = letter(a, 100)
  const bar = Math.max(11, stem(100) * 0.82)
  const width = Math.max(l.w + bar * 1.7, 88)
  const horizon = l.h * 0.9
  return done(
    `<clipPath id="${id}-a"><rect x="-20" y="-20" width="320" height="${round(horizon + 20)}"/></clipPath>` +
      `<g clip-path="url(#${id}-a)">${put(l, (width - l.w) / 2, 0)}</g>` +
      `<rect y="${round(horizon + bar * 0.62)}" width="${round(width)}" height="${round(bar)}"/>`,
  )
}
