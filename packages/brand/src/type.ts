import { buildTheme, type ThemeSpec } from '../../tokens/src/index.ts'
import { Font, type Settings, type TextShape } from './font.ts'

export interface Face {
  font: Font
  settings: Settings
  /** Letter spacing of big text, in em. */
  tracking: number
}

const familyOf = (stack: string) => stack.match(/^"([^"]+)"/)?.[1] ?? stack.split(',')[0]?.trim() ?? stack

const fonts = new Map<string, Font>()
/** Opening a font takes a moment, so each one is opened once. */
function openFont(family: string) {
  const font = fonts.get(family) ?? new Font(family)
  fonts.set(family, font)
  return font
}

export function faces(spec: ThemeSpec): { display: Face; sans: Face } {
  const { shape } = buildTheme(spec)
  const wght = Number(shape['font-weight-display'])
  return {
    display: {
      font: openFont(familyOf(spec.type.display)),
      settings: { wght },
      tracking: spec.type.displayTracking,
    },
    sans: { font: openFont(familyOf(spec.type.sans)), settings: { wght: 500 }, tracking: -0.006 },
  }
}

export const shapeText = (face: Face, text: string, size: number): TextShape =>
  face.font.shape(text, size, face.settings, face.tracking)
export const measureText = (face: Face, text: string, size: number) =>
  face.font.measure(text, size, face.settings, face.tracking)

/** Curly quotes and no stray spaces, because a share picture is a small poster. */
export const tidy = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(^|[\s([{])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s([{])'/g, '$1‘')
    .replace(/'/g, '’')

/**
 * Breaks text into at most `max` lines that are as even as they can be, and never leaves one short
 * word alone on the last line if there is another way. `null` when it does not fit.
 */
export function breakLines(text: string, max: number, fits: (line: string) => number): string[] | null {
  const words = text.split(' ')
  const n = words.length
  const width = (a: number, b: number) => fits(words.slice(a, b).join(' '))
  let greedy = 1
  let start = 0
  for (let i = 1; i <= n; i++) {
    if (width(start, i) <= 1) continue
    if (i - 1 === start) return null
    start = i - 1
    greedy++
    if (width(start, i) > 1) return null
  }
  if (greedy > max) return null
  // Best way to set words from i on, in exactly `greedy` lines.
  const best = new Map<string, { cost: number; lines: string[] }>()
  const solve = (i: number, lines: number): { cost: number; lines: string[] } => {
    const key = `${i} ${lines}`
    const known = best.get(key)
    if (known) return known
    let out = { cost: Infinity, lines: [] as string[] }
    if (lines === 1) {
      const w = width(i, n)
      const lonely = n - i === 1 && n > 2 && w < 0.4 ? 0.6 : 0
      if (w <= 1) out = { cost: (1 - w) ** 2 * 0.6 + lonely, lines: [words.slice(i).join(' ')] }
    } else {
      for (let j = i + 1; j <= n - lines + 1; j++) {
        const w = width(i, j)
        if (w > 1) break
        const rest = solve(j, lines - 1)
        // A line should not end on a small word such as "a" or "the".
        const weak = /^(a|an|the|of|to|in|on|and|or|for|is|as|at|by)$/i.test(words[j - 1] as string)
          ? 0.03
          : 0
        const alone = j - i === 1 && w < 0.3 ? 0.3 : 0
        const cost = (1 - w) ** 2 + weak + alone + rest.cost
        if (cost < out.cost) out = { cost, lines: [words.slice(i, j).join(' '), ...rest.lines] }
      }
    }
    best.set(key, out)
    return out
  }
  const found = solve(0, greedy)
  return Number.isFinite(found.cost) ? found.lines : null
}

export interface Block {
  lines: string[]
  size: number
  leading: number
  /** From the top of the capitals in the first line to the last baseline. */
  height: number
  width: number
  cut: boolean
}

export interface Room {
  width: number
  height: number
  max: number
  min: number
  lines: number
}

/** The largest size at which the text fits. Text that is too long even at the smallest size is cut with an ellipsis. */
export function fitText(face: Face, text: string, room: Room): Block {
  const cap = face.font.metrics.cap
  const at = (value: string, size: number): Block | null => {
    const leading = size * (size > 70 ? 1.04 : size > 44 ? 1.12 : 1.24)
    const lines = breakLines(value, room.lines, (line) => measureText(face, line, size) / room.width)
    if (!lines) return null
    const height = cap * size + (lines.length - 1) * leading
    if (height > room.height) return null
    return {
      lines,
      size,
      leading,
      height,
      width: Math.max(...lines.map((l) => measureText(face, l, size))),
      cut: false,
    }
  }
  // Halving the range each time finds the largest size in a few tries.
  const largest = (low: number, high: number, attempt: (n: number) => Block | null) => {
    let best: Block | null = null
    while (low <= high) {
      const middle = Math.floor((low + high) / 2)
      const block = attempt(middle)
      if (block) {
        best = block
        low = middle + 1
      } else high = middle - 1
    }
    return best
  }
  const block = largest(0, Math.floor((room.max - room.min) / 2), (n) => at(text, room.min + n * 2))
  if (block) return block
  const words = text.split(' ')
  const cut =
    largest(1, words.length - 1, (n) =>
      at(
        `${words
          .slice(0, n)
          .join(' ')
          .replace(/[,.;:–-]+$/, '')}…`,
        room.min,
      ),
    ) ?? largest(1, words[0]?.length ?? 1, (n) => at(`${words[0]?.slice(0, n)}…`, room.min))
  if (cut) return { ...cut, cut: true }
  throw new Error('There is no room for this text.')
}

/** Draws a block with the top of its capitals at `y`. The first stroke of every line starts exactly at `x`. */
export function drawBlock(face: Face, block: Block, x: number, y: number, color: string) {
  const first = y + face.font.metrics.cap * block.size
  return block.lines
    .map((line, i) => drawLine(face, line, block.size, x, first + i * block.leading, color))
    .join('')
}

export function drawLine(face: Face, text: string, size: number, x: number, baseline: number, color: string) {
  const s = shapeText(face, text, size)
  return `<path fill="${color}" transform="translate(${(x - s.ink.left).toFixed(2)} ${baseline.toFixed(2)})" d="${s.path}"/>`
}
