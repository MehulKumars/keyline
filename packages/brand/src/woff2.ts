import { brotliDecompressSync } from 'node:zlib'

/**
 * Unpacks a WOFF2 file with nothing but Node, so the brand kit can read the web fonts that are
 * already installed. Written from the W3C format description. Only what drawing text needs:
 * the glyph and metrics tables are handed over in their packed form, not turned back into a TTF.
 */

const KNOWN =
  'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'

export interface Point {
  x: number
  y: number
  on: boolean
}
export interface Component {
  glyph: number
  dx: number
  dy: number
  /** xx, xy, yx, yy */
  matrix: [number, number, number, number]
}
export interface Glyph {
  contours: Point[][]
  components: Component[]
}

/** Reads big-endian numbers one after another. */
export class Reader {
  readonly view: DataView
  at: number
  constructor(data: Uint8Array, at = 0) {
    this.view = new DataView(data.buffer, data.byteOffset, data.byteLength)
    this.at = at
  }
  u8() {
    return this.view.getUint8(this.at++)
  }
  i8() {
    return this.view.getInt8(this.at++)
  }
  u16() {
    this.at += 2
    return this.view.getUint16(this.at - 2)
  }
  i16() {
    this.at += 2
    return this.view.getInt16(this.at - 2)
  }
  u32() {
    this.at += 4
    return this.view.getUint32(this.at - 4)
  }
  f2dot14() {
    return this.i16() / 16384
  }
  tag() {
    return String.fromCharCode(this.u8(), this.u8(), this.u8(), this.u8())
  }
  skip(n: number) {
    this.at += n
    return this
  }
  /** WOFF2 variable length number, 7 bits per byte. */
  base128() {
    let v = 0
    for (let i = 0; i < 5; i++) {
      const b = this.u8()
      v = v * 128 + (b & 0x7f)
      if (!(b & 0x80)) return v
    }
    throw new Error('broken font: number too long')
  }
  /** WOFF2 short number: one byte up to 252, then three escape codes. */
  short255() {
    const code = this.u8()
    if (code === 253) return this.u16()
    if (code === 254) return this.u8() + 506
    if (code === 255) return this.u8() + 253
    return code
  }
}

export interface FontTables {
  /** Tables stored as they are in a TTF. */
  raw: Map<string, Uint8Array>
  glyphs: Glyph[]
  /** Width of each glyph in font units, at the font's default settings. */
  advances: number[]
}

export function readWoff2(file: Uint8Array): FontTables {
  const r = new Reader(file)
  if (r.tag() !== 'wOF2') throw new Error('not a WOFF2 file')
  r.skip(8)
  const count = r.u16()
  r.skip(6)
  const packedSize = r.u32()
  r.at = 48
  const names = KNOWN.match(/.{4} ?/g)?.map((t) => t.slice(0, 4)) as string[]
  const list: { tag: string; size: number; transformed: boolean }[] = []
  for (let i = 0; i < count; i++) {
    const flags = r.u8()
    const tag = (flags & 63) === 63 ? r.tag() : (names[flags & 63] as string)
    const version = flags >> 6
    const outline = tag === 'glyf' || tag === 'loca'
    const transformed = outline ? version !== 3 : version !== 0
    const original = r.base128()
    list.push({ tag, transformed, size: transformed ? r.base128() : original })
  }
  const data = brotliDecompressSync(file.subarray(r.at, r.at + packedSize))
  const raw = new Map<string, Uint8Array>()
  const packed = new Set<string>()
  let at = 0
  for (const t of list) {
    raw.set(t.tag, data.subarray(at, at + t.size))
    if (t.transformed) packed.add(t.tag)
    at += t.size
  }
  const glyf = raw.get('glyf')
  if (!glyf || !packed.has('glyf')) throw new Error('this font has no packed TrueType outlines')
  const hhea = raw.get('hhea') as Uint8Array
  return {
    raw,
    glyphs: readGlyphs(glyf),
    advances: readAdvances(raw.get('hmtx') as Uint8Array, new Reader(hhea, 34).u16(), packed.has('hmtx')),
  }
}

function readAdvances(table: Uint8Array, long: number, packed: boolean) {
  const r = new Reader(table, packed ? 1 : 0)
  return Array.from({ length: long }, () => {
    const advance = r.u16()
    if (!packed) r.skip(2)
    return advance
  })
}

function readGlyphs(table: Uint8Array): Glyph[] {
  const head = new Reader(table, 4)
  const total = head.u16()
  head.skip(2)
  const sizes = Array.from({ length: 7 }, () => head.u32())
  let at = head.at
  const streams = sizes.map((size) => {
    const s = new Reader(table, at)
    at += size
    return s
  })
  const [contourCounts, pointCounts, flags, coords, composites] = streams as [
    Reader,
    Reader,
    Reader,
    Reader,
    Reader,
  ]
  const glyphs: Glyph[] = []
  for (let g = 0; g < total; g++) {
    const n = contourCounts.i16()
    const glyph: Glyph = { contours: [], components: [] }
    if (n > 0) {
      const lengths = Array.from({ length: n }, () => pointCounts.short255())
      let x = 0
      let y = 0
      for (const length of lengths) {
        const contour: Point[] = []
        for (let i = 0; i < length; i++) {
          const flag = flags.u8()
          const [dx, dy] = readStep(flag & 0x7f, coords)
          x += dx
          y += dy
          contour.push({ x, y, on: flag >> 7 === 0 })
        }
        glyph.contours.push(contour)
      }
      coords.short255() // length of the hinting program, which lives in its own stream
    } else if (n < 0) {
      let more = true
      let hinted = false
      while (more) {
        const f = composites.u16()
        const id = composites.u16()
        const [dx, dy] = f & 1 ? [composites.i16(), composites.i16()] : [composites.i8(), composites.i8()]
        const m: Component['matrix'] = [1, 0, 0, 1]
        if (f & 0x08) m[0] = m[3] = composites.f2dot14()
        else if (f & 0x40) {
          m[0] = composites.f2dot14()
          m[3] = composites.f2dot14()
        } else if (f & 0x80) for (let i = 0; i < 4; i++) m[i] = composites.f2dot14()
        glyph.components.push({ glyph: id, dx: f & 2 ? dx : 0, dy: f & 2 ? dy : 0, matrix: m })
        hinted ||= (f & 0x100) !== 0
        more = (f & 0x20) !== 0
      }
      if (hinted) coords.short255()
    }
    glyphs.push(glyph)
  }
  return glyphs
}

/** One pen movement. The flag says how many bytes follow and which way they point. */
function readStep(flag: number, r: Reader): [number, number] {
  const sign = (bit: number, v: number) => (bit & 1 ? v : -v)
  if (flag < 10) return [0, sign(flag, ((flag & 14) << 7) + r.u8())]
  if (flag < 20) return [sign(flag, (((flag - 10) & 14) << 7) + r.u8()), 0]
  if (flag < 84) {
    const f = flag - 20
    const b = r.u8()
    return [sign(flag, 1 + (f & 0x30) + (b >> 4)), sign(flag >> 1, 1 + ((f & 0x0c) << 2) + (b & 15))]
  }
  if (flag < 120) {
    const f = flag - 84
    const dx = 1 + (Math.floor(f / 12) << 8) + r.u8()
    return [sign(flag, dx), sign(flag >> 1, 1 + (((f % 12) >> 2) << 8) + r.u8())]
  }
  if (flag < 124) {
    const a = r.u8()
    const b = r.u8()
    return [sign(flag, (a << 4) + (b >> 4)), sign(flag >> 1, ((b & 15) << 8) + r.u8())]
  }
  return [sign(flag, r.u16()), sign(flag >> 1, r.u16())]
}
