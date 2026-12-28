// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { Resvg } from '@resvg/resvg-js'
import { describe, expect, it } from 'vitest'
import {
  type BrandInput,
  breakLines,
  drawOg,
  faces,
  findTheme,
  initials,
  layouts,
  makeKit,
  measureText,
  monogram,
  type OgLayout,
  palettes,
  ratio,
  readIco,
  readMark,
  styles,
} from '../packages/brand/src/index.ts'
import { themes } from '../packages/tokens/src/index.ts'

const MARK =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="#0b6e4f"><path d="M6 10h28v6H6zM6 24h18v6H6z"/></svg>'
const TWO_COLORS =
  '<svg viewBox="0 0 40 40"><circle cx="16" cy="20" r="12" fill="#e4572e"/><path d="M18 8h14v24H18z" fill="#17324d"/></svg>'

const size = (file: string | Buffer | undefined) => {
  if (!(file instanceof Buffer) || file.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG')
  return [file.readUInt32BE(16), file.readUInt32BE(20)]
}
const pixels = (file: string | Buffer | undefined) => {
  const [w, h] = size(file) as [number, number]
  const href = `data:image/png;base64,${(file as Buffer).toString('base64')}`
  const image = new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><image href="${href}" width="${w}" height="${h}"/></svg>`,
  ).render()
  return { data: image.pixels, w, h }
}

/** Smallest valid PNG picture of one colour, so the picture layout has something to show. */
function picture(width: number, height: number) {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })
  const crc = (b: Buffer) => {
    let c = 0xffffffff
    for (const v of b) c = (table[(c ^ v) & 255] as number) ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length, 0)
    body.copy(out, 4)
    out.writeUInt32BE(crc(body), body.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(width, 0)
  head.writeUInt32BE(height, 4)
  head.set([8, 0], 8)
  const file = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(Buffer.alloc((width + 1) * height, 160))),
    chunk('IEND', Buffer.alloc(0)),
  ])
  return { href: `data:image/png;base64,${file.toString('base64')}`, width, height }
}

describe('a full kit', () => {
  const { files } = makeKit({
    name: 'Earshot',
    mark: MARK,
    theme: 'chalkline',
    url: 'https://earshot.app/',
    description: 'Calls & meetings, "written down"',
  })

  it('has every file at its promised size', () => {
    expect([...files.keys()].sort()).toEqual(
      [
        'apple-touch-icon.png',
        'favicon.ico',
        'favicon.svg',
        'head.html',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
        'lockup-dark.svg',
        'lockup-light.svg',
        'mark-dark.png',
        'mark-dark.svg',
        'mark-light.png',
        'mark-light.svg',
        'mark-mono.svg',
        'og-square.png',
        'og.png',
        'site.webmanifest',
      ].sort(),
    )
    expect(size(files.get('apple-touch-icon.png'))).toEqual([180, 180])
    expect(size(files.get('icon-192.png'))).toEqual([192, 192])
    expect(size(files.get('icon-512.png'))).toEqual([512, 512])
    expect(size(files.get('icon-maskable-512.png'))).toEqual([512, 512])
    expect(size(files.get('og.png'))).toEqual([1200, 630])
    expect(size(files.get('og-square.png'))).toEqual([1080, 1080])
  })

  it('packs an ICO that opens and holds 16, 32 and 48', () => {
    const icons = readIco(files.get('favicon.ico') as Buffer)
    expect(icons.map((i) => i.size)).toEqual([16, 32, 48])
    for (const i of icons) expect(size(i.png)).toEqual([i.size, i.size])
  })

  it('gives the tab icon a dark version, and pages outlines instead of live text', () => {
    expect(files.get('favicon.svg')).toContain('prefers-color-scheme:dark')
    for (const f of ['lockup-light.svg', 'lockup-dark.svg'])
      expect(files.get(f)).not.toMatch(/<text|font-family/)
    expect(files.get('mark-mono.svg')).toContain('currentColor')
    expect(files.get('mark-mono.svg')).not.toMatch(/#[0-9a-f]{6}/i)
  })

  it('writes tags that are safe to paste and point at files that exist', () => {
    const head = files.get('head.html') as string
    expect(head).toContain('content="https://earshot.app/og.png"')
    expect(head).toContain('Calls &amp; meetings, &quot;written down&quot;')
    for (const [, file] of head.matchAll(/(?:href|content)="(?:https:\/\/earshot\.app)?\/([\w.-]+)"/g))
      expect(files.has(file as string), file).toBe(true)
    const manifest = JSON.parse(files.get('site.webmanifest') as string) as { icons: { src: string }[] }
    for (const icon of manifest.icons) expect(files.has(icon.src)).toBe(true)
  })

  it('puts the folder in front of every address when the site lives in one', () => {
    const kit = makeKit({ name: 'Earshot', mark: MARK, base: 'earshot' })
    expect(kit.files.get('head.html')).toContain('href="/earshot/favicon.svg"')
    expect(kit.files.get('head.html')).not.toContain('href="/favicon')
  })
})

/** Android may show only a circle of 80% of the width. */
it.each([
  ['wide', { name: 'A', mark: MARK }],
  ['two colours', { name: 'A', mark: TWO_COLORS }],
  ...Object.keys(styles).map((style) => [style, { name: 'Wren', style } as BrandInput] as const),
] as [string, BrandInput][])(
  'maskable icon keeps the mark in the safe zone: %s',
  (_, input) => {
    const { data, w, h } = pixels(makeKit(input).files.get('icon-maskable-512.png'))
    const ground = [data[0], data[1], data[2]] as number[]
    let far = 0
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const at = (y * w + x) * 4
        if (data[at + 3] !== 255) throw new Error('a maskable icon must be solid to its edges')
        const off = ground.reduce((sum, v, i) => sum + Math.abs(v - (data[at + i] as number)), 0)
        if (off > 24) far = Math.max(far, Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2))
      }
    expect(far).toBeGreaterThan(w * 0.2)
    expect(far).toBeLessThanOrEqual(w * 0.4)
  },
  20_000,
)

const TITLES = {
  name: 'Earshot',
  short: 'It ships',
  usual: 'Every call, written down',
  long: 'Everything we learned from moving four years of recorded calls into a search index that fits on one small server',
  endless: 'Notes about the very long history of every single recording we have ever made and kept. '.repeat(
    6,
  ),
  word: 'Donaudampfschifffahrtsgesellschaftskapitänsmütze',
}

describe.each(themes.map((t) => [t.id]))('share pictures in %s', (id) => {
  const spec = findTheme(id)
  const { display, sans } = faces(spec)
  const mark = readMark(MARK)
  const shot = picture(1600, 1000)

  it.each(Object.keys(layouts) as OgLayout[])(
    '%s: text stays inside its room',
    (layout) => {
      for (const [width, height] of [
        [1200, 630],
        [1080, 1080],
      ] as const) {
        for (const [kind, title] of Object.entries(TITLES)) {
          const { blocks, notes } = drawOg({
            layout,
            width,
            height,
            name: 'Earshot',
            title,
            description: 'Records calls and turns them into notes you can search.',
            site: 'earshot.app',
            by: { name: 'Asha Verma', role: 'History teacher, Pune' },
            picture: shot,
            mark,
            palette: palettes(spec).light,
            display,
            sans,
          })
          for (const { block, x, y, room } of blocks) {
            const where = `${layout} ${kind} ${width}`
            expect(block.width, where).toBeLessThanOrEqual(room.width + 0.5)
            expect(block.height, where).toBeLessThanOrEqual(room.height + 0.5)
            expect(x + block.width, where).toBeLessThanOrEqual(width - 40)
            expect(y, where).toBeGreaterThanOrEqual(40)
            expect(y + block.height, where).toBeLessThanOrEqual(height - 40)
            expect(block.size, where).toBeGreaterThanOrEqual(24)
          }
          if (kind !== 'endless' && kind !== 'word') expect(notes, `${layout} ${kind}`).toEqual([])
        }
      }
    },
    30_000,
  )

  it('can be read: text and mark on paper, mark on brand', () => {
    const { light, dark } = palettes(spec)
    for (const p of [light, dark]) {
      expect(ratio(p.ink, p.paper)).toBeGreaterThan(7)
      expect(ratio(p.quiet, p.paper)).toBeGreaterThan(4.5)
      expect(ratio(p.mark, p.paper)).toBeGreaterThan(3)
      expect(ratio(p.onBrand, p.brand)).toBeGreaterThan(4.5)
    }
  })
})

describe('type', () => {
  const { display } = faces(findTheme('primer'))

  it('draws the chosen weight and kerns pairs', () => {
    const { font } = display
    expect(font.measure('Notes', 100, { wght: 900 })).toBeGreaterThan(
      font.measure('Notes', 100, { wght: 400 }),
    )
    const apart = font.measure('A', 100, {}) + font.measure('V', 100, {})
    expect(font.measure('AV', 100, {})).toBeLessThan(apart)
    expect(font.missing('Žluťoučký kůň')).toEqual([])
    expect(font.missing('音')).toEqual(['音'])
  })

  it('does not leave one short word alone at the end', () => {
    const width = 900
    const lines = breakLines(
      'The house remembers what we did to it',
      3,
      (l) => measureText(display, l, 90) / width,
    )
    expect(lines?.join(' ')).toBe('The house remembers what we did to it')
    expect(lines?.at(-1)?.includes(' ')).toBe(true)
  })
})

describe('marks', () => {
  it('takes one-colour marks apart from coloured ones, and trims empty space', () => {
    const one = readMark(MARK)
    expect(one.oneColor).toBe(true)
    expect(one.body).not.toContain('#0b6e4f')
    expect(one.box.x).toBeCloseTo(6, 0)
    expect(one.box.width).toBeCloseTo(28, 0)
    expect(readMark(TWO_COLORS).oneColor).toBe(false)
  })

  it('keeps black and white inside masks, where they mean hide and show', () => {
    const cut = readMark(
      '<svg viewBox="0 0 10 10"><mask id="m"><path fill="#fff" d="M0 0h10v10H0z"/><path fill="#000" d="M0 0h5v10H0z"/></mask><path fill="#c00" mask="url(#m)" d="M0 0h10v10H0z"/></svg>',
    )
    expect(cut.oneColor).toBe(true)
    expect(cut.box.x).toBeCloseTo(5, 0)
  })

  it('says what is wrong in words', () => {
    expect(() => readMark('hello')).toThrow('not an SVG')
    expect(() => readMark('<svg viewBox="0 0 1 1"><text>A</text></svg>')).toThrow('outlines')
    expect(() => readMark('<svg viewBox="0 0 9 9"><path d=""/></svg>')).toThrow('empty')
    expect(() => makeKit({ name: '' })).toThrow('needs a name')
    expect(() => makeKit({ name: 'A', theme: 'beige' })).toThrow('primer')
    expect(() => makeKit({ name: 'A', og: { layout: 'quote' } })).toThrow('--by')
  })

  it('takes initials from any name', () => {
    expect(initials('Boardlift')).toEqual(['B', 'o'])
    expect(initials('Platform Zero')).toEqual(['P', 'Z'])
    expect(initials('édition 9')).toEqual(['É', '9'])
    expect(initials('X')).toEqual(['X', 'x'])
  })

  it.each(themes.map((t) => [t.id]))('every monogram style is solid enough for a tab in %s', (id) => {
    const face = faces(findTheme(id)).display
    for (const style of Object.keys(styles) as (keyof typeof styles)[]) {
      const m = monogram('Earshot', face, style)
      expect(m.box.width / m.box.height, style).toBeGreaterThan(0.35)
      expect(m.box.width / m.box.height, style).toBeLessThan(1.9)
    }
  })
})

describe("Keyline's own files", () => {
  const home = `${import.meta.dirname}/../`
  const config = JSON.parse(readFileSync(`${home}packages/brand/keyline/brand.json`, 'utf8'))
  const { files } = makeKit({
    ...config,
    mark: readFileSync(`${home}packages/brand/keyline/mark.svg`, 'utf8'),
    og: { layout: config.og, title: config.title },
  })

  it('are what the kit makes today', () => {
    // Pictures are only checked for being there, because their bytes can differ between computers.
    for (const [file, content] of files) {
      if (file === 'head.html') continue
      const path = `${home}apps/docs/public/${file}`
      expect(existsSync(path), file).toBe(true)
      if (typeof content === 'string') expect(readFileSync(path, 'utf8'), file).toBe(content)
    }
  })

  it('are linked from the docs page', () => {
    const page = readFileSync(`${home}apps/docs/index.html`, 'utf8')
    for (const tag of (files.get('head.html') as string).trim().split('\n')) expect(page).toContain(tag)
  })
})
