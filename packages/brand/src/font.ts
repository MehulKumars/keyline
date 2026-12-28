import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { type FontTables, type Point, Reader, readWoff2 } from './woff2.ts'

/** Axis settings, such as `{ wght: 620, opsz: 48 }`. */
export type Settings = Record<string, number>

interface Axis {
  tag: string
  min: number
  normal: number
  max: number
}
type Outline = { contours: Point[][]; advance: number }

/** One font file (one alphabet subset of a family). */
class FontFile {
  readonly tables: FontTables
  readonly unitsPerEm: number
  readonly capHeight: number
  readonly xHeight: number
  readonly axes: Axis[]
  private readonly chars: Map<number, number>
  private readonly pairs: ((left: number, right: number) => number)[]
  private readonly drawn = new Map<string, Outline>()

  constructor(path: string) {
    this.tables = readWoff2(readFileSync(path))
    const { raw } = this.tables
    this.unitsPerEm = new Reader(raw.get('head') as Uint8Array, 18).u16()
    const os2 = new Reader(raw.get('OS/2') as Uint8Array, 86)
    this.xHeight = os2.i16()
    this.capHeight = os2.i16()
    this.axes = readAxes(raw.get('fvar'))
    this.chars = readCmap(raw.get('cmap') as Uint8Array)
    this.pairs = readKerning(raw.get('GPOS'))
  }

  glyph(char: string) {
    return this.chars.get(char.codePointAt(0) as number)
  }

  kern(left: number, right: number) {
    let sum = 0
    for (const pair of this.pairs) sum += pair(left, right)
    return sum
  }

  /** Axis settings on the -1 to 1 scale the font's own tables use. */
  private place(wanted: number[]) {
    const place = this.axes.map((a, i) => {
      const v = wanted[i] as number
      if (v === a.normal) return 0
      return v < a.normal ? (v - a.normal) / (a.normal - a.min) : (v - a.normal) / (a.max - a.normal)
    })
    const avar = this.tables.raw.get('avar')
    if (!avar) return place
    const r = new Reader(avar, 8)
    return place.map((v) => {
      const map = Array.from({ length: r.u16() }, () => [r.f2dot14(), r.f2dot14()] as const)
      for (let i = 1; i < map.length; i++) {
        const [a, b] = [map[i - 1], map[i]] as [readonly [number, number], readonly [number, number]]
        if (v <= b[0]) return b[0] === a[0] ? b[1] : a[1] + ((v - a[0]) / (b[0] - a[0])) * (b[1] - a[1])
      }
      return v
    })
  }

  outline(id: number, settings: Settings): Outline {
    const wanted = this.axes.map((a) => Math.min(a.max, Math.max(a.min, settings[a.tag] ?? a.normal)))
    const key = `${id} ${wanted.join(' ')}`
    const known = this.drawn.get(key)
    if (known) return known
    const outline = this.shape(id, this.place(wanted))
    this.drawn.set(key, outline)
    return outline
  }

  private shape(id: number, place: number[]): Outline {
    const { glyphs, advances, raw } = this.tables
    const source = glyphs[id]
    const width = advances[Math.min(id, advances.length - 1)] ?? 0
    if (!source) return { contours: [], advance: width }
    const composite = source.components.length > 0
    // The four extra points at the end carry the glyph's width and height.
    const flat: Point[] = composite
      ? source.components.map((c) => ({ x: c.dx, y: c.dy, on: true }))
      : source.contours.flat()
    const points = [...flat, ...[0, width, 0, 0].map((x) => ({ x, y: 0, on: true }))]
    const ends: number[] = []
    if (!composite) for (const c of source.contours) ends.push((ends.at(-1) ?? 0) + c.length)
    const gvar = raw.get('gvar')
    const moves = gvar && place.some(Boolean) ? readMoves(gvar, id, place, points, ends) : null
    const moved = points.map((p, i) =>
      moves ? { ...p, x: p.x + (moves[i * 2] as number), y: p.y + (moves[i * 2 + 1] as number) } : p,
    )
    const [origin, end] = moved.slice(flat.length) as [Point, Point]
    const advance = end.x - origin.x
    if (!composite) {
      return {
        advance,
        contours: ends.map((e, i) =>
          moved.slice(ends[i - 1] ?? 0, e).map((p) => ({ ...p, x: p.x - origin.x })),
        ),
      }
    }
    const contours = source.components.flatMap((c, i) => {
      const at = moved[i] as Point
      const [xx, xy, yx, yy] = c.matrix
      return this.shape(c.glyph, place).contours.map((contour) =>
        contour.map((p) => ({
          x: p.x * xx + p.y * yx + at.x - origin.x,
          y: p.x * xy + p.y * yy + at.y,
          on: p.on,
        })),
      )
    })
    return { contours, advance }
  }
}

function readAxes(table: Uint8Array | undefined): Axis[] {
  if (!table) return []
  const r = new Reader(table, 4)
  const start = r.u16()
  r.skip(2)
  const count = r.u16()
  const size = r.u16()
  return Array.from({ length: count }, (_, i) => {
    r.at = start + i * size
    const fixed = () => r.i16() + r.u16() / 65536
    return { tag: r.tag(), min: fixed(), normal: fixed(), max: fixed() }
  })
}

function readCmap(table: Uint8Array) {
  const map = new Map<number, number>()
  const r = new Reader(table, 2)
  const starts = Array.from({ length: r.u16() }, () => r.skip(4).u32())
  for (const start of starts) {
    r.at = start
    const format = r.u16()
    if (format === 12) {
      const groups = r.skip(10).u32()
      for (let i = 0; i < groups; i++) {
        const [from, to, glyph] = [r.u32(), r.u32(), r.u32()]
        for (let c = from; c <= to; c++) map.set(c, glyph + c - from)
      }
    } else if (format === 4) {
      const n = r.skip(4).u16() / 2
      r.skip(6)
      const list = (read: () => number) => Array.from({ length: n }, read)
      const ends = list(() => r.u16())
      r.skip(2)
      const from = list(() => r.u16())
      const delta = list(() => r.i16())
      const base = r.at
      const offsets = list(() => r.u16())
      for (let i = 0; i < n; i++) {
        for (let c = from[i] as number; c <= (ends[i] as number) && c !== 0xffff; c++) {
          const offset = offsets[i] as number
          let glyph = c
          if (offset) {
            r.at = base + i * 2 + offset + (c - (from[i] as number)) * 2
            glyph = r.u16()
            if (!glyph) continue
          }
          map.set(c, (glyph + (delta[i] as number)) & 0xffff)
        }
      }
    }
  }
  return map
}

/** How far each point moves for these axis settings. Points a master leaves out follow their neighbours. */
function readMoves(table: Uint8Array, id: number, place: number[], points: Point[], ends: number[]) {
  const total = new Float64Array(points.length * 2)
  const r = new Reader(table, 4)
  const axes = r.u16()
  const sharedCount = r.u16()
  const sharedAt = r.u32()
  r.skip(2)
  const long = r.u16() & 1
  const dataAt = r.u32()
  const offset = (i: number) => {
    r.at = 20 + i * (long ? 4 : 2)
    return long ? r.u32() : r.u16() * 2
  }
  const start = dataAt + offset(id)
  if (dataAt + offset(id + 1) === start) return total
  r.at = start
  const head = r.u16()
  let data = start + r.u16()
  const tuple = () => Array.from({ length: axes }, () => r.f2dot14())
  const headers = Array.from({ length: head & 0x0fff }, () => {
    const size = r.u16()
    const index = r.u16()
    let peak: number[]
    if (index & 0x8000) peak = tuple()
    else {
      const back = r.at
      r.at = sharedAt + (index & 0x0fff) * axes * 2
      if ((index & 0x0fff) >= sharedCount) throw new Error('broken font: unknown shared tuple')
      peak = tuple()
      r.at = back
    }
    const range = index & 0x4000 ? ([tuple(), tuple()] as const) : null
    return { size, own: (index & 0x2000) !== 0, peak, range }
  })
  r.at = data
  const shared = head & 0x8000 ? readPointNumbers(r) : null
  data = r.at
  for (const h of headers) {
    let amount = 1
    h.peak.forEach((peak, i) => {
      const v = place[i] ?? 0
      if (peak === 0 || v === peak) return
      const from = h.range ? (h.range[0][i] as number) : Math.min(0, peak)
      const to = h.range ? (h.range[1][i] as number) : Math.max(0, peak)
      if (v <= from || v >= to) amount = 0
      else amount *= v < peak ? (v - from) / (peak - from) : (to - v) / (to - peak)
    })
    if (amount) {
      r.at = data
      const chosen = h.own ? readPointNumbers(r) : shared
      const ids = chosen ?? points.map((_, i) => i)
      const xs = readDeltas(r, ids.length)
      const ys = readDeltas(r, ids.length)
      const dx: (number | undefined)[] = new Array(points.length)
      const dy: (number | undefined)[] = new Array(points.length)
      ids.forEach((p, i) => {
        dx[p] = xs[i]
        dy[p] = ys[i]
      })
      if (chosen) {
        let first = 0
        for (const end of ends) {
          followNeighbours(dx, points, 'x', first, end)
          followNeighbours(dy, points, 'y', first, end)
          first = end
        }
      }
      for (let i = 0; i < points.length; i++) {
        total[i * 2] = (total[i * 2] as number) + (dx[i] ?? 0) * amount
        total[i * 2 + 1] = (total[i * 2 + 1] as number) + (dy[i] ?? 0) * amount
      }
    }
    data += h.size
  }
  return total
}

/** `null` means every point. */
function readPointNumbers(r: Reader): number[] | null {
  let count = r.u8()
  if (count === 0) return null
  if (count & 0x80) count = ((count & 0x7f) << 8) | r.u8()
  const out: number[] = []
  let last = 0
  while (out.length < count) {
    const control = r.u8()
    for (let i = 0; i <= (control & 0x7f); i++) {
      last += control & 0x80 ? r.u16() : r.u8()
      out.push(last)
    }
  }
  return out
}

function readDeltas(r: Reader, count: number) {
  const out: number[] = []
  while (out.length < count) {
    const control = r.u8()
    for (let i = 0; i <= (control & 0x3f); i++)
      out.push(control & 0x80 ? 0 : control & 0x40 ? r.i16() : r.i8())
  }
  return out
}

function followNeighbours(
  moves: (number | undefined)[],
  points: Point[],
  axis: 'x' | 'y',
  first: number,
  end: number,
) {
  const known: number[] = []
  for (let i = first; i < end; i++) if (moves[i] !== undefined) known.push(i)
  if (known.length === 0 || known.length === end - first) return
  known.forEach((a, k) => {
    const b = known[(k + 1) % known.length] as number
    const [pa, pb] = [(points[a] as Point)[axis], (points[b] as Point)[axis]]
    const [ma, mb] = [moves[a] as number, moves[b] as number]
    const next = (i: number) => (i + 1 === end ? first : i + 1)
    for (let i = next(a); i !== b; i = next(i)) {
      const p = (points[i] as Point)[axis]
      if (pa === pb) moves[i] = ma === mb ? ma : 0
      else if (p <= Math.min(pa, pb)) moves[i] = pa < pb ? ma : mb
      else if (p >= Math.max(pa, pb)) moves[i] = pa > pb ? ma : mb
      else moves[i] = ma + ((p - pa) / (pb - pa)) * (mb - ma)
    }
  })
}

/** Pair kerning from the `kern` feature. Taken at the font's default weight, which is close enough to see. */
function readKerning(table: Uint8Array | undefined) {
  const pairs: ((left: number, right: number) => number)[] = []
  if (!table) return pairs
  const r = new Reader(table, 6)
  const [features, lookups] = [r.u16(), r.u16()]
  r.at = features
  const wanted = new Set<number>()
  const list = Array.from({ length: r.u16() }, () => ({ tag: r.tag(), at: features + r.u16() }))
  for (const f of list.filter((x) => x.tag === 'kern')) {
    r.at = f.at + 2
    for (let i = r.u16(); i > 0; i--) wanted.add(r.u16())
  }
  for (const index of [...wanted].sort((a, b) => a - b)) {
    r.at = lookups + 2 + index * 2
    const lookup = lookups + r.u16()
    r.at = lookup
    const type = r.u16()
    r.skip(2)
    const subs = Array.from({ length: r.u16() }, () => lookup + r.u16())
    const tables = subs.flatMap((at) => {
      let start = at
      if (type === 9) {
        r.at = at + 2
        if (r.u16() !== 2) return []
        start = at + r.u32()
      } else if (type !== 2) return []
      return [readPairs(table, start)]
    })
    // Within a lookup the first table that knows the pair wins.
    pairs.push((left, right) => {
      for (const t of tables) {
        const v = t(left, right)
        if (v !== undefined) return v
      }
      return 0
    })
  }
  return pairs
}

function readPairs(table: Uint8Array, start: number) {
  const r = new Reader(table, start)
  const format = r.u16()
  const coverage = readCoverage(table, start + r.u16())
  const [one, two] = [r.u16(), r.u16()]
  const bits = (v: number) => v.toString(2).replaceAll('0', '').length
  const size = (bits(one) + bits(two)) * 2
  const skip = bits(one & 3) * 2
  const value = (at: number) => (one & 4 ? new Reader(table, at + skip).i16() : 0)
  if (format === 1) {
    const sets = Array.from({ length: r.u16() }, () => start + r.u16())
    const known = new Map<number, Map<number, number>>()
    return (left: number, right: number) => {
      const i = coverage.get(left)
      if (i === undefined) return undefined
      let set = known.get(i)
      if (!set) {
        set = new Map()
        const s = new Reader(table, sets[i] as number)
        for (let n = s.u16(); n > 0; n--) {
          set.set(s.u16(), value(s.at))
          s.skip(size)
        }
        known.set(i, set)
      }
      return set.get(right)
    }
  }
  const first = readClasses(table, start + r.u16())
  const second = readClasses(table, start + r.u16())
  r.skip(2)
  const columns = r.u16()
  const base = r.at
  return (left: number, right: number) =>
    coverage.has(left)
      ? value(base + ((first.get(left) ?? 0) * columns + (second.get(right) ?? 0)) * size)
      : undefined
}

function readCoverage(table: Uint8Array, start: number) {
  const r = new Reader(table, start)
  const map = new Map<number, number>()
  const format = r.u16()
  const count = r.u16()
  for (let i = 0; i < count; i++) {
    if (format === 1) map.set(r.u16(), i)
    else {
      const [from, to, index] = [r.u16(), r.u16(), r.u16()]
      for (let g = from; g <= to; g++) map.set(g, index + g - from)
    }
  }
  return map
}

function readClasses(table: Uint8Array, start: number) {
  const r = new Reader(table, start)
  const map = new Map<number, number>()
  if (r.u16() === 1) {
    const first = r.u16()
    for (let n = r.u16(), i = 0; i < n; i++) map.set(first + i, r.u16())
  } else {
    for (let n = r.u16(); n > 0; n--) {
      const [from, to, value] = [r.u16(), r.u16(), r.u16()]
      for (let g = from; g <= to; g++) map.set(g, value)
    }
  }
  return map
}

export interface TextShape {
  /** SVG path data, baseline at y = 0, first letter starting at x = 0. */
  path: string
  /** How far the next letter would start. */
  width: number
  /** Edges of what is really drawn, without the empty space the font puts around letters. */
  ink: { left: number; top: number; right: number; bottom: number }
}

/** A family, spread over its alphabet files. Files are opened only when a character needs them. */
export class Font {
  readonly name: string
  private readonly folder: string
  private readonly ids: string[]
  private readonly open = new Map<string, FontFile>()

  constructor(family: string) {
    this.name = family
    const slug = family
      .replace(/ Variable$/, '')
      .toLowerCase()
      .replaceAll(' ', '-')
    const pkg = `@fontsource-variable/${slug}`
    let home: string
    try {
      home = dirname(createRequire(import.meta.url).resolve(`${pkg}/package.json`))
    } catch {
      throw new Error(`The font "${family}" is not installed. Add the package ${pkg}.`)
    }
    this.folder = join(home, 'files')
    // "standard" carries every axis, so big text can use the drawing made for big sizes.
    const kind = existsSync(join(this.folder, `${slug}-latin-standard-normal.woff2`)) ? 'standard' : 'wght'
    const end = `-${kind}-normal.woff2`
    const all = readdirSync(this.folder).filter((f) => f.endsWith(end))
    const rank = (f: string) => (f === `${slug}-latin${end}` ? 0 : f === `${slug}-latin-ext${end}` ? 1 : 2)
    this.ids = all.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  }

  private file(id: string) {
    const f = this.open.get(id) ?? new FontFile(join(this.folder, id))
    this.open.set(id, f)
    return f
  }

  private get main() {
    return this.file(this.ids[0] as string)
  }

  private find(char: string) {
    for (const id of this.ids) {
      const file = this.file(id)
      const glyph = file.glyph(char)
      if (glyph !== undefined) return { file, glyph }
    }
    return null
  }

  has(char: string) {
    return this.find(char) !== null
  }

  /** Characters this family cannot draw. */
  missing(text: string) {
    return [...new Set(text)].filter((c) => !this.has(c))
  }

  /** Heights as a share of the font size. */
  get metrics() {
    const { capHeight, xHeight, unitsPerEm } = this.main
    return { cap: capHeight / unitsPerEm, x: xHeight / unitsPerEm }
  }

  private walk(
    text: string,
    size: number,
    tracking: number,
    visit?: (o: Outline, x: number, k: number) => void,
    settings: Settings = {},
  ) {
    let x = 0
    let before: { file: FontFile; glyph: number } | null = null
    for (const char of text) {
      const hit = this.find(char) ?? this.find('?')
      if (!hit) continue
      const k = size / hit.file.unitsPerEm
      if (before?.file === hit.file) x += hit.file.kern(before.glyph, hit.glyph) * k
      const outline = hit.file.outline(hit.glyph, { opsz: Math.round(size / 4) * 4, ...settings })
      visit?.(outline, x, k)
      x += outline.advance * k + tracking * size
      before = hit
    }
    return text ? x - tracking * size : 0
  }

  measure(text: string, size: number, settings: Settings, tracking = 0) {
    return this.walk(text, size, tracking, undefined, settings)
  }

  shape(text: string, size: number, settings: Settings, tracking = 0): TextShape {
    const parts: string[] = []
    const ink = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
    const width = this.walk(
      text,
      size,
      tracking,
      (o, x, k) => {
        for (const c of o.contours) {
          parts.push(contourPath(c, x, k))
          for (const p of c) {
            ink.left = Math.min(ink.left, x + p.x * k)
            ink.right = Math.max(ink.right, x + p.x * k)
            ink.top = Math.min(ink.top, -p.y * k)
            ink.bottom = Math.max(ink.bottom, -p.y * k)
          }
        }
      },
      settings,
    )
    return { path: parts.join(''), width, ink: parts.length ? ink : { left: 0, top: 0, right: 0, bottom: 0 } }
  }
}

const num = (v: number) => String(Math.round(v * 100) / 100)

/** TrueType curves are quadratic and may leave out the points halfway between two handles. */
function contourPath(contour: Point[], dx: number, k: number) {
  if (contour.length < 2) return ''
  const p = contour.map((q) => ({ x: dx + q.x * k, y: -q.y * k, on: q.on }))
  const half = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, on: true })
  const first = p.findIndex((q) => q.on)
  const ring =
    first < 0 ? [half(p.at(-1) as Point, p[0] as Point), ...p] : [...p.slice(first), ...p.slice(0, first)]
  const start = ring[0] as Point
  let d = `M${num(start.x)} ${num(start.y)}`
  let handle: Point | null = null
  for (const q of [...ring.slice(1), start]) {
    if (q.on) {
      d += handle ? `Q${num(handle.x)} ${num(handle.y)} ${num(q.x)} ${num(q.y)}` : `L${num(q.x)} ${num(q.y)}`
      handle = null
    } else {
      if (handle) {
        const m = half(handle, q)
        d += `Q${num(handle.x)} ${num(handle.y)} ${num(m.x)} ${num(m.y)}`
      }
      handle = q
    }
  }
  return `${d}Z`
}
