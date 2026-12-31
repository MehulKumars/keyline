import { buildTheme, type Tokens } from './build-theme.ts'
import { toHex } from './color.ts'
import type { ThemeSpec } from './themes.ts'

/**
 * A theme as a DESIGN.md: https://github.com/google-labs-code/design.md. Design tools and AI agents read it
 * without knowing Kulfi UI. The front matter has the values, the text says what they are for.
 */

/** What an interface needs to be told. Hover steps and sidebars follow from these. */
const COLOURS = [
  'background',
  'foreground',
  'sunken',
  'card',
  'popover',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'accent',
  'muted-foreground',
  'border',
  'border-strong',
  'input',
  'ring',
  'brand',
  'brand-foreground',
  'brand-text',
  'brand-soft',
  'success-text',
  'success-soft',
  'warning-text',
  'warning-soft',
  'destructive',
  'destructive-foreground',
  'destructive-text',
  'destructive-soft',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
]

const hex = (value: string) => {
  const [l = 0, c = 0, h = 0] = (/oklch\(([\d.]+) ([\d.]+) ([\d.]+)/.exec(value)?.slice(1) ?? []).map(Number)
  return toHex({ l, c, h })
}
const px = (rem: string) => `${Math.round(Number.parseFloat(rem) * 16 * 100) / 100}px`
/** The large sizes grow with the screen. A file like this can only name one, so it names the largest. */
const largest = (size: string) => px(/clamp\([^,]+,[^,]+,\s*([\d.]+rem)\)/.exec(size)?.[1] ?? size)

function type(shape: Tokens, size: string, family: string, weight: number) {
  const at = (key: string) => shape[`text-${size}${key}`] as string
  return [
    `fontFamily: ${JSON.stringify(family)}`,
    `fontSize: ${largest(at(''))}`,
    `fontWeight: ${weight}`,
    `lineHeight: ${at('--line-height')}`,
    `letterSpacing: ${at('--letter-spacing').replace(/^-?0em$/, '0em')}`,
  ]
}

const EDGE = {
  line: 'Panels are held by a hairline. No shadow on them.',
  lift: 'Panels are lifted off a tinted page by a soft shadow and have no line.',
  fill: 'Panels are held by a change of tone. No line, no shadow.',
}
const first = (stack: string) => (stack.split(',')[0] as string).replaceAll('"', '').replace(' Variable', '')

/** The front matter and the first paragraph. The rules, which are the same for every theme, follow it. */
export function designHead(spec: ThemeSpec): string {
  const { shape, light, dark } = buildTheme(spec)
  const { sans, display, mono, displayWeight } = spec.type
  const colours = (mode: Tokens) => COLOURS.map((k) => `    ${k}: "${hex(mode[k] as string)}"`).join('\n')
  const styles: [string, string[]][] = [
    ['headline-display', type(shape, '6xl', first(display), displayWeight)],
    ['headline-lg', type(shape, '4xl', first(display), displayWeight)],
    ['headline-md', type(shape, '3xl', first(display), displayWeight)],
    ['title', type(shape, 'lg', first(sans), 600)],
    ['body-md', type(shape, 'base', first(sans), 400)],
    ['body-sm', type(shape, 'sm', first(sans), 400)],
    ['label-md', type(shape, 'sm', first(sans), 500)],
    ['label-sm', type(shape, 'xs', first(sans), 400)],
    ['code', type(shape, 'sm', first(mono), 400)],
  ]
  const radii = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(
    (k) => `  ${k}: ${px(shape[`radius-${k}`] as string)}`,
  )
  const moves = [
    ['press', 'duration-press', 'ease-out'],
    ['hover', 'duration-quick', 'ease-out'],
    ['state-change', 'duration-base', 'ease-out'],
    ['surface-enter', 'duration-panel', 'ease-out'],
    ['surface-exit', 'duration-press', 'ease-out'],
    ['drawer', 'duration-drawer', 'ease-drawer'],
  ].map(
    ([name, time, ease]) =>
      `  ${name}:\n    duration: ${shape[time as string]}\n    timingFunction: ${shape[ease as string]}`,
  )
  const control = px(shape['control-md'] as string)
  const loud = spec.primary === 'ink' ? 'the ink colour' : 'the brand colour'
  return `---
version: alpha
name: Kulfi UI ${spec.title}
description: ${JSON.stringify(spec.look)}
colors:
  primary: "${hex(light.primary as string)}"
  brand: "${hex(light.brand as string)}"
  light:
${colours(light)}
  dark:
${colours(dark)}
typography:
${styles.map(([name, lines]) => `  ${name}:\n${lines.map((l) => `    ${l}`).join('\n')}`).join('\n')}
rounded:
${radii.join('\n')}
  full: 9999px
spacing:
  unit: ${spec.unit}px
  control: ${control}
  touch: 44px
motion:
${moves.join('\n')}
components:
  button-primary:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: ${control}
  button-secondary:
    backgroundColor: "{colors.light.secondary}"
    textColor: "{colors.light.secondary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: ${control}
  field:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: ${control}
  panel:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    rounded: "{rounded.xl}"
---

# Kulfi UI ${spec.title}

${spec.look} ${EDGE[spec.edge]} The main button has ${loud}, and there is one of them on a screen.

Good for: ${spec.goodFor.replace(/^\w/, (c) => c.toLowerCase())} Not for: ${spec.notFor.replace(/^\w/, (c) => c.toLowerCase())}

The values above are worked out, so that every text can be read on what it stands on. In code use their names (\`bg-card\`, \`text-muted-foreground\`) and never the numbers. Both modes always exist, and it was drawn in ${spec.leads} first.
`
}

/** The whole file: this theme, then the rules of the house. */
export const designFile = (spec: ThemeSpec, rules: string) =>
  `${designHead(spec)}\n${rules.replace(/^---\n[\s\S]*?\n---\n+/, '').replace(/^# .*\n+/, '')}`
