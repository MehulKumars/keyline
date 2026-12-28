import { Resvg } from '@resvg/resvg-js'
import { fromHex, type ThemeSpec, themes } from '../../tokens/src/index.ts'
import { writeIco } from './ico.ts'
import { centre, type Mark, readMark, round, wrap } from './mark.ts'
import { type MonogramStyle, monogram, styles } from './monogram.ts'
import { drawOg, layouts, lockup, type OgLayout, type Picture } from './og.ts'
import { bothWays, palettes } from './palette.ts'
import { faces, tidy } from './type.ts'

export interface BrandInput {
  name: string
  /** SVG source of the mark. Without it a monogram is made from the name. */
  mark?: string
  /** A second drawing for dark backgrounds. Only marks with several colours need one. */
  markDark?: string
  /** How to draw the monogram. */
  style?: MonogramStyle
  /** Theme id. */
  theme?: string
  /** Brand colour as hex, in place of the theme's own. */
  color?: string
  /** One sentence for search results and share previews. */
  description?: string
  /** Address of the site. Share pictures need a full address to show up. */
  url?: string
  /** Folder the files are served from. */
  base?: string
  /** What the app icon and the browser tab stand on. */
  tile?: 'brand' | 'ink' | 'paper'
  /** `mark` shows the bare mark in the browser tab, `tile` puts it on a rounded square. */
  favicon?: 'mark' | 'tile'
  og?: {
    layout?: OgLayout
    title?: string
    by?: { name: string; role?: string }
    picture?: Picture
    mode?: 'light' | 'dark'
  }
}

export interface BrandKit {
  files: Map<string, string | Buffer>
  notes: string[]
  mark: Mark
}

export const png = (svg: string, width: number) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: false } })
    .render()
    .asPng()

const attribute = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/** Size of the mark on a tile. Limited by its longest side and by how far its corners reach. */
const onTile = (mark: Mark, size: number, side: number, reach: number) =>
  mark.box.height *
  Math.min((size * side) / Math.max(mark.box.width, mark.box.height), (size * reach) / mark.reach)

export function findTheme(id = 'primer', color?: string): ThemeSpec {
  const spec = themes.find((t) => t.id === id)
  if (!spec) throw new Error(`There is no theme "${id}". Choose from: ${themes.map((t) => t.id).join(', ')}`)
  if (!color) return spec
  if (!/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) throw new Error(`"${color}" is not a hex colour`)
  return { ...spec, brand: fromHex(color) }
}

export function makeKit(input: BrandInput): BrandKit {
  const name = input.name?.trim()
  if (!name) throw new Error('The project needs a name. Pass --name "Earshot"')
  const spec = findTheme(input.theme, input.color)
  if (input.style && !(input.style in styles))
    throw new Error(`There is no style "${input.style}". Choose from: ${Object.keys(styles).join(', ')}`)
  const layout = input.og?.layout ?? 'title'
  if (!(layout in layouts))
    throw new Error(`There is no layout "${layout}". Choose from: ${Object.keys(layouts).join(', ')}`)

  const { light, dark } = palettes(spec)
  const { display, sans } = faces(spec)
  const files: BrandKit['files'] = new Map()
  const notes: string[] = []
  const missing = display.font.missing(tidy(`${name}${input.og?.title ?? ''}`))
  if (missing.length)
    notes.push(`${display.font.name} cannot draw ${missing.join(' ')}. A "?" stands in for it.`)

  const mark = input.mark ? readMark(input.mark) : monogram(name, display, input.style)
  const markDark = input.markDark ? readMark(input.markDark) : mark
  if (!input.mark)
    notes.push('No mark was given, so this is a monogram. It holds the place until there is a real one.')
  if (!mark.oneColor && !input.markDark)
    notes.push(
      'The mark has its own colours, so they are kept on dark too. Pass --mark-dark if it gets lost there.',
    )

  const box = (m: Mark) => ({ ...m.box })
  const alone = (m: Mark, color: string) => wrap(box(m), m.body, ` color="${color}"`)
  const wide = (m: Mark) => Math.round(1024 * Math.min(1, m.box.width / m.box.height))
  files.set('mark-light.svg', alone(mark, light.mark))
  files.set('mark-dark.svg', alone(markDark, dark.mark))
  files.set('mark-light.png', png(alone(mark, light.mark), wide(mark)))
  files.set('mark-dark.png', png(alone(markDark, dark.mark), wide(markDark)))
  // Takes the colour of the text around it when it is placed inside a page.
  const flat = mark.oneColor
    ? mark.body
    : `<defs><filter id="mono" color-interpolation-filters="sRGB"><feFlood flood-color="currentColor"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs><g filter="url(#mono)">${mark.body}</g>`
  files.set('mark-mono.svg', wrap(box(mark), flat))

  for (const [mode, c, m] of [
    ['light', light, mark],
    ['dark', dark, markDark],
  ] as const) {
    const l = lockup(m, name, display, { x: 0, y: 0, height: 100, mark: c.mark, ink: c.ink })
    const view = { x: 0, y: -l.above, width: l.width, height: 100 + l.above + l.below }
    files.set(
      `lockup-${mode}.svg`,
      wrap(
        view,
        `<title>${attribute(name)}</title>${l.svg}`,
        ` width="${round(view.width)}" height="${round(view.height)}" role="img"`,
      ),
    )
  }

  // Icons on a tile
  const tile = input.tile ?? (mark.oneColor ? 'brand' : 'paper')
  const [ground, figure] =
    tile === 'brand'
      ? [light.brand, light.onBrand]
      : tile === 'ink'
        ? [light.ink, light.paper]
        : [light.paper, light.mark]
  const icon = (corner: number, side: number, reach: number) =>
    wrap(
      { x: 0, y: 0, width: 512, height: 512 },
      `<rect width="512" height="512" rx="${corner}" fill="${ground}"/>${centre(mark, 512, onTile(mark, 512, side, reach), figure)}`,
    )
  files.set('apple-touch-icon.png', png(icon(0, 0.6, 0.38), 180))
  files.set('icon-192.png', png(icon(112, 0.62, 0.4), 192))
  files.set('icon-512.png', png(icon(112, 0.62, 0.4), 512))
  // Android may cut anything outside a circle of 40% of the width.
  files.set('icon-maskable-512.png', png(icon(0, 0.56, 0.36), 512))

  // Browser tab
  const bare = (input.favicon ?? (light.pale || !mark.oneColor ? 'tile' : 'mark')) === 'mark'
  const square = { x: 0, y: 0, width: 32, height: 32 }
  const tabTile = (color = figure) =>
    `<rect width="32" height="32" rx="7" fill="${ground}"/>${centre(mark, 32, onTile(mark, 32, 0.74, 0.47), color)}`
  const whole = mark.box.height * (32 / Math.max(mark.box.width, mark.box.height))
  files.set(
    'favicon.svg',
    bare && mark.oneColor
      ? wrap(
          square,
          `<style>.mark{color:${light.mark}}@media (prefers-color-scheme:dark){.mark{color:${dark.mark}}}</style><g class="mark">${centre(mark, 32, whole, 'inherit').replace(' color="inherit"', '')}</g>`,
        )
      : wrap(square, bare ? centre(mark, 32, whole, light.ink) : tabTile()),
  )
  const still = wrap(square, bare ? centre(mark, 32, whole, bothWays(light.mark)) : tabTile())
  files.set('favicon.ico', writeIco([16, 32, 48].map((size) => ({ size, png: png(still, size) }))))

  // Share pictures
  const mode = input.og?.mode ?? spec.leads
  const site = input.url?.replace(/^https?:\/\//, '').replace(/\/$/, '')
  for (const [file, width, height] of [
    ['og.png', 1200, 630],
    ['og-square.png', 1080, 1080],
  ] as const) {
    const og = drawOg({
      layout,
      width,
      height,
      name,
      title: input.og?.title || name,
      description: input.description,
      site,
      by: input.og?.by,
      picture: input.og?.picture,
      mark: mode === 'dark' ? markDark : mark,
      palette: mode === 'dark' ? dark : light,
      display,
      sans,
    })
    files.set(file, png(og.svg, width))
    notes.push(...og.notes)
  }

  const base = `/${(input.base ?? '').replace(/^\/|\/$/g, '')}/`.replace('//', '/')
  files.set(
    'site.webmanifest',
    `${JSON.stringify(
      {
        name,
        short_name: name.length > 12 ? name.split(' ')[0] : name,
        ...(input.description && { description: input.description }),
        // Relative to this file, so the site can live in a folder.
        start_url: '.',
        display: 'standalone',
        background_color: light.paper,
        theme_color: ground,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      null,
      2,
    )}\n`,
  )
  const origin = input.url?.replace(/\/$/, '')
  // The address may already end in the folder the files are in.
  const folder = origin?.endsWith(base.slice(0, -1)) ? '/' : base
  const full = (file: string) => `${origin ?? ''}${origin ? folder : base}${file}`
  if (!origin)
    notes.push('No --url was given. Put the full address in og:image in head.html, or previews stay empty.')
  const title =
    input.og?.title && input.og.title !== name && layout !== 'quote' ? `${name}: ${input.og.title}` : name
  const tag = (kind: string, key: string, content: string) =>
    `<meta ${kind}="${key}" content="${attribute(content)}" />`
  files.set(
    'head.html',
    `${[
      `<link rel="icon" href="${base}favicon.ico" sizes="32x32" />`,
      `<link rel="icon" href="${base}favicon.svg" type="image/svg+xml" />`,
      `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png" />`,
      `<link rel="manifest" href="${base}site.webmanifest" />`,
      `<meta name="theme-color" content="${light.paper}" media="(prefers-color-scheme: light)" />`,
      `<meta name="theme-color" content="${dark.paper}" media="(prefers-color-scheme: dark)" />`,
      tag('property', 'og:type', 'website'),
      tag('property', 'og:site_name', name),
      tag('property', 'og:title', title),
      ...(input.description ? [tag('property', 'og:description', input.description)] : []),
      ...(origin ? [tag('property', 'og:url', `${origin}/`)] : []),
      tag('property', 'og:image', full('og.png')),
      tag('property', 'og:image:width', '1200'),
      tag('property', 'og:image:height', '630'),
      tag('property', 'og:image:alt', input.og?.title ? `${name}. ${input.og.title}` : name),
      tag('name', 'twitter:card', 'summary_large_image'),
    ].join('\n')}\n`,
  )
  return { files, notes, mark }
}
