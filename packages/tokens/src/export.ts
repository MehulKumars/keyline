/**
 * Turns a theme into text for each place that can use it. Nothing here touches the disk, so
 * the token build and the theme editor on the site give exactly the same files.
 */
import { buildTheme, type Mode, type Tokens } from './build-theme.ts'
import { toHex } from './color.ts'
import { needsPoints, pointsCss } from './points.ts'
import type { ThemeSpec } from './themes.ts'

type Json = Record<string, unknown>

export const isColor = (v: string) => /^oklch\([^)]*\)$/.test(v)
/** Shadows are stored as elevation-*, because Tailwind owns the name shadow-*. */
export const cssName = (k: string) => (k.startsWith('shadow-') ? k.replace('shadow-', 'elevation-') : k)
export const cssLines = (t: Tokens, pad = '  ') =>
  Object.entries(t)
    .map(([k, v]) => `${pad}--${cssName(k)}: ${v};`)
    .join('\n')

/** One theme for a whole site: `:root` for light and `.dark` for dark. */
export function themeCss(spec: ThemeSpec) {
  const t = buildTheme(spec)
  return `/* ${spec.title}: ${spec.look} */\n${needsPoints(spec) ? `${pointsCss}\n\n` : ''}:root {\n  color-scheme: light;\n${cssLines(t.shape)}\n${cssLines(t.light)}\n}\n\n.dark {\n  color-scheme: dark;\n${cssLines(t.dark)}\n}\n`
}

/** One theme among others, chosen with `data-theme`. The default one also answers without it. */
export function scopedThemeCss(spec: ThemeSpec, isDefault: boolean) {
  const t = buildTheme(spec)
  const own = `[data-theme="${spec.id}"]`
  const light = isDefault
    ? `:root, ${own}, .light${own}, .dark .light${own}`
    : `${own}, .light${own}, .dark .light${own}`
  // The last one lets a single section go dark on a light page: <section class="dark">.
  const dark = isDefault
    ? `.dark, .dark ${own}, .dark${own}`
    : `.dark ${own}, .dark${own}, ${own} .dark:not([data-theme])`
  return `/* ${spec.title}: ${spec.look} */\n${light} {\n  color-scheme: light;\n${cssLines(t.shape)}\n${cssLines(t.light)}\n}\n${dark} {\n  color-scheme: dark;\n${cssLines(t.dark)}\n}`
}

const parse = (v: string) => {
  const m = v.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)$/)
  if (!m) return undefined
  const [l, c, h] = [Number(m[1]), Number(m[2]), Number(m[3])]
  return { l, c, h, alpha: m[4] ? Number(m[4]) / 100 : 1 }
}
const pick = (t: Tokens, re: RegExp) => Object.entries(t).filter(([k]) => re.test(k))
/** Without the punctuation helper, which only means something in CSS. */
const realFonts = (stack: string) => stack.replace('"Kulfi UI Points", ', '')
const rem = (v: string) => ({ value: Number.parseFloat(v), unit: 'rem' })

/** Colours of one mode in the 2025.10 community format. */
export function modeTokens(spec: ThemeSpec, mode: Mode): Json {
  const color: Json = { $type: 'color' }
  for (const [k, v] of Object.entries(buildTheme(spec)[mode])) {
    const p = parse(v)
    if (p)
      color[k] = {
        $value: { colorSpace: 'oklch', components: [p.l, p.c, p.h], alpha: p.alpha, hex: toHex(p) },
      }
  }
  return { color }
}

/** Sizes, times and fonts in the 2025.10 community format. The same in both modes. */
export function baseTokens(spec: ThemeSpec): Json {
  const { shape } = buildTheme(spec)
  return {
    $description: `${spec.title}. ${spec.look}`,
    radius: Object.fromEntries([
      ['$type', 'dimension'],
      ...pick(shape, /^radius-/).map(([k, v]) => [k.slice(7), { $value: rem(v) }]),
    ]),
    control: Object.fromEntries([
      ['$type', 'dimension'],
      ...pick(shape, /^control-/).map(([k, v]) => [k.slice(8), { $value: rem(v) }]),
    ]),
    spacing: { $type: 'dimension', unit: { $value: rem(shape.spacing as string) } },
    duration: Object.fromEntries([
      ['$type', 'duration'],
      ...pick(shape, /^duration-/).map(([k, v]) => [
        k.slice(9),
        { $value: { value: Number.parseFloat(v), unit: 'ms' } },
      ]),
    ]),
    ease: Object.fromEntries([
      ['$type', 'cubicBezier'],
      ...pick(shape, /^ease-/).map(([k, v]) => [k.slice(5), { $value: v.match(/[\d.]+/g)?.map(Number) }]),
    ]),
    font: Object.fromEntries([
      ['$type', 'fontFamily'],
      ...pick(shape, /^font-(sans|display|mono)$/).map(([k, v]) => [
        k.slice(5),
        {
          $value: realFonts(v)
            .split(', ')
            .map((f) => f.replaceAll('"', '')),
        },
      ]),
    ]),
  }
}

/** Says how the base file and the two mode files fit together. */
export const resolverTokens = (): Json => ({
  version: '2025.10',
  sets: { base: { sources: [{ $ref: 'base.tokens.json' }] } },
  modifiers: {
    mode: {
      default: 'light',
      contexts: { light: [{ $ref: 'light.tokens.json' }], dark: [{ $ref: 'dark.tokens.json' }] },
    },
  },
  resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/mode' }],
})

/** Figma can import variables natively, but only sRGB colours and pixel sizes. One file per mode. */
export function figmaTokens(spec: ThemeSpec, mode: Mode): Json {
  const t = buildTheme(spec)
  const color: Json = { $type: 'color' }
  for (const [k, v] of Object.entries(t[mode])) {
    const p = parse(v)
    if (!p) continue
    const hex = toHex(p)
    const components = [1, 3, 5].map((i) =>
      Number((Number.parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)),
    )
    color[k] = { $value: { colorSpace: 'srgb', components, alpha: p.alpha, hex } }
  }
  const size = (re: RegExp, cut: number) =>
    Object.fromEntries([
      ['$type', 'dimension'],
      ...pick(t.shape, re).map(([k, v]) => [
        k.slice(cut),
        { $value: { value: Number.parseFloat(v) * 16, unit: 'px' } },
      ]),
    ])
  return { color, radius: size(/^radius-/, 7), control: size(/^control-/, 8) }
}

/** Flat hex values for places without CSS: React Native, games, desktop bars, email. */
export function nativeTokens(spec: ThemeSpec): Json {
  const t = buildTheme(spec)
  const flat = (tk: Tokens) =>
    Object.fromEntries(
      Object.entries(tk).flatMap(([k, v]) => {
        const p = parse(v)
        return p && p.alpha === 1 ? [[k, toHex(p)]] : []
      }),
    )
  return {
    theme: spec.id,
    light: flat(t.light),
    dark: flat(t.dark),
    px: Object.fromEntries(
      pick(t.shape, /^(radius|control)-|^spacing$/).map(([k, v]) => [k, Number.parseFloat(v) * 16]),
    ),
    ms: Object.fromEntries(pick(t.shape, /^duration-/).map(([k, v]) => [k.slice(9), Number.parseFloat(v)])),
    font: Object.fromEntries(
      pick(t.shape, /^font-(sans|display|mono)$/).map(([k, v]) => [
        k.slice(5),
        (realFonts(v).split(',')[0] as string).replaceAll('"', '').replace(' Variable', ''),
      ]),
    ),
  }
}
