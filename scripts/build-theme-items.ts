/**
 * Turns each theme into a registry item, so a project gets one with
 * `npx shadcn@latest add MehulKumars/kulfi-ui/theme-pista`.
 * Writes registry/items.gen.json, which build-registry.ts puts at the top of registry.json.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss, { type ChildNode, type Container } from 'postcss'
import { buildTheme, type Tokens } from '../packages/tokens/src/build-theme.ts'
import { needsPoints, pointsFont } from '../packages/tokens/src/points.ts'
import { themes } from '../packages/tokens/src/themes.ts'

const root = join(import.meta.dirname, '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')

type Css = { [key: string]: string | Css }

/** The registry format wants CSS as nested objects. */
function toObject(container: Container<ChildNode>): Css {
  const out: Css = {}
  container.each((node) => {
    if (node.type === 'decl') out[node.prop] = node.important ? `${node.value} !important` : node.value
    else if (node.type === 'rule') out[node.selector.replace(/\s*\n\s*/g, ' ')] = toObject(node)
    else if (node.type === 'atrule') {
      const key = `@${node.name} ${node.params}`.trim()
      out[key] = node.nodes ? toObject(node as Container<ChildNode>) : {}
    }
  })
  return out
}

const base = toObject(postcss.parse(read('registry/styles/base.css')))

/** The part of the Tailwind file that maps utilities to variables. */
const inline: Tokens = {}
postcss.parse(read('packages/tokens/dist/css/tailwind.css')).walkAtRules('theme', (rule) => {
  if (rule.params !== 'inline') return
  rule.walkDecls((d) => {
    inline[d.prop.slice(2)] = d.value
  })
})

const FONTS: Record<string, string> = {
  'Schibsted Grotesk': 'schibsted-grotesk',
  'Hanken Grotesk': 'hanken-grotesk',
  'Bricolage Grotesque': 'bricolage-grotesque',
  'Martian Mono': 'martian-mono',
  'Spline Sans Mono': 'spline-sans-mono',
  Literata: 'literata',
  Onest: 'onest',
  'Big Shoulders': 'big-shoulders',
  'Atkinson Hyperlegible Next': 'atkinson-hyperlegible-next',
  'Atkinson Hyperlegible Mono': 'atkinson-hyperlegible-mono',
  Besley: 'besley',
  Cabin: 'cabin',
  Signika: 'signika',
  Nunito: 'nunito',
  'Sour Gummy': 'sour-gummy',
  'Familjen Grotesk': 'familjen-grotesk',
}

const rename = (t: Tokens) =>
  Object.fromEntries(Object.entries(t).map(([k, v]) => [k.replace(/^shadow-/, 'elevation-'), v]))

const items = themes.map((spec) => {
  const t = buildTheme(spec)
  const fonts = [...new Set([spec.type.sans, spec.type.display, spec.type.mono])].map((f) => {
    const name = f.match(/"([^"]+) Variable"/)?.[1] ?? ''
    const file = FONTS[name]
    if (!file) throw new Error(`no font package known for ${name}`)
    return `@fontsource-variable/${file}`
  })
  // Real italics where the typeface has them. The browser loads the file only when a page uses one.
  const italics = fonts
    .slice(0, new Set([spec.type.sans, spec.type.display]).size)
    .filter((f) => existsSync(join(root, 'node_modules', f, 'wght-italic.css')))
    .map((f) => `${f}/wght-italic.css`)
  // Values that only the CSS reads stay on :root. The rest also become Tailwind utilities.
  const plain = /^(control|duration|spring|radius$)/
  const shape = Object.entries(t.shape)
  return {
    name: `theme-${spec.id}`,
    type: 'registry:theme',
    title: `${spec.title} theme`,
    description: `${spec.look} ${spec.goodFor}`,
    categories: ['themes'],
    dependencies: fonts,
    cssVars: {
      theme: { ...inline, ...Object.fromEntries(shape.filter(([k]) => !plain.test(k))) },
      light: { ...Object.fromEntries(shape), ...rename(t.light) },
      dark: rename(t.dark),
    },
    css: {
      ...Object.fromEntries([...fonts, ...italics].map((f) => [`@import "${f}"`, {}])),
      // The space makes the shadcn tool take it as a plain rule. Without it the tool stops at the quotes in the name.
      ...(needsPoints(spec) && { ' @font-face': pointsFont }),
      ...base,
    },
    docs: `Fonts are imported from ${fonts.join(', ')}. Put class="dark" on <html> for dark mode.`,
  }
})

writeFileSync(join(root, 'registry/items.gen.json'), `${JSON.stringify(items, null, 2)}\n`)
console.log(`theme items: ${items.length}`)
