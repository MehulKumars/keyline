import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { designHead } from '../../tokens/src/design-file.ts'
import { themes } from '../../tokens/src/themes.ts'
import type { Kit } from './kit.ts'

interface Part {
  name: string
  kind: string
  group: string
  summary: string
  useWhen: string[]
  avoidWhen: string[]
  rules?: string[]
  props: string
  demo: string | null
}

const KIND: Record<string, string> = {
  page: 'whole pages',
  block: 'page sections',
  motion: 'motion',
  background: 'backgrounds',
  illustration: 'illustrations',
}

/** Tailwind's own at-rules mean nothing to a browser, so they are cut out for projects without it. */
export function withoutUtilities(css: string): string {
  let out = ''
  for (let i = 0; i < css.length; ) {
    const at = css.indexOf('@utility', i)
    if (at < 0) return out + css.slice(i)
    // Take the comment that explains the utility along.
    const before = css.slice(i, at)
    out += before.replace(/\/\*(?:(?!\*\/)[\s\S])*\*\/\s*$/, '')
    let depth = 0
    let j = css.indexOf('{', at)
    for (; j < css.length; j++) {
      if (css[j] === '{') depth++
      else if (css[j] === '}' && --depth === 0) break
    }
    i = j + 1
  }
  return out
}

/** Takes the script out of the hook's source, with its constants filled in, so there is one place to change it. */
function themeScript(source: string): string {
  const value = (name: string) => new RegExp(`^(?:export )?const ${name} = '(.*)'$`, 'm').exec(source)?.[1]
  const script = /^export const themeScript = `(.*)`$/m.exec(source)?.[1]
  const filled = script?.replace(/\$\{(\w+)\}/g, (all, name) => value(name) ?? all)
  if (!filled || filled.includes('${')) throw new Error('themeScript in theme-script.ts could not be read')
  return filled
}

export function load(root: string): Kit {
  const read = (p: string) => readFileSync(join(root, p), 'utf8')
  const dist = 'packages/tokens/dist/css'
  const parts = (JSON.parse(read('catalog.json')).parts as Part[]).filter((p) => p.kind !== 'lib')
  const versions = JSON.parse(read('package.json')).dependencies as Record<string, string>
  const items = JSON.parse(read('registry.json')).items as { name: string; css?: object }[]
  // Whole screens and page sections first: they save the most work.
  const order = ['page', 'block', 'ui', 'motion', 'background', 'illustration', 'hook']
  const label = (p: Part) => (KIND[p.kind] ? `${p.group} (${KIND[p.kind]})` : p.group)
  parts.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
  const groups = [...new Set(parts.map(label))]
  const base = read('registry/styles/base.css')
  return {
    themes: themes.map((t) => {
      const item = items.find((i) => i.name === `theme-${t.id}`)
      const fontImports = Object.keys(item?.css ?? {}).flatMap((k) => /^@import "(.+)"$/.exec(k)?.[1] ?? [])
      const packages = [...new Set(fontImports.map((f) => f.split('/').slice(0, 2).join('/')))]
      return {
        id: t.id,
        title: t.title,
        goodFor: t.goodFor,
        css: read(`${dist}/${t.id}.css`),
        design: designHead(t),
        fonts: Object.fromEntries(packages.map((n) => [n, versions[n] ?? 'latest'])),
        fontImports,
        fontFaces: packages
          .map((n) =>
            read(`node_modules/${n}/index.css`)
              .replaceAll('./files/', `./fonts/${n.split('/')[1]}/`)
              .trim(),
          )
          .join('\n\n'),
      }
    }),
    appLink: read('registry/lib/app-link.tsx'),
    tailwind: read(`${dist}/tailwind.css`),
    base,
    plainBase: `${withoutUtilities(base.slice(base.indexOf('@layer base')))
      .replace(/\n{3,}/g, '\n\n')
      .trim()}\n`,
    classes: read('registry/styles/classes.css'),
    index: groups
      .map(
        (g) =>
          `- ${g}: ${parts
            .filter((p) => label(p) === g)
            .map((p) => p.name)
            .join(', ')}`,
      )
      .join('\n'),
    parts: `# Kulfi UI parts

Written by the Kulfi UI setup. Add one with \`npx shadcn@latest add MehulKumars/kulfi-ui/<name>\`.
Props leave out \`className\`, \`children\` and what the element or Base UI part takes.

${groups
  .map(
    (g) =>
      `## ${g}\n\n${parts
        .filter((p) => label(p) === g)
        .map((p) =>
          [
            `### ${p.name}`,
            p.summary,
            `- Use when: ${p.useWhen.join('; ')}`,
            `- Not when: ${p.avoidWhen.join('; ')}`,
            p.rules?.length ? `- Rules: ${p.rules.join('; ')}` : '',
            p.props ? `- Props: ${p.props.replaceAll('\n', '\n  ')}` : '',
            p.demo ? `- Example: https://raw.githubusercontent.com/MehulKumars/kulfi-ui/main/${p.demo}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        )
        .join('\n\n')}`,
  )
  .join('\n\n')}
`,
    pages: read('skills/kulfi-ui/references/pages.md'),
    design: read('DESIGN.md')
      .replace(/^---\n[\s\S]*?\n---\n+/, '')
      .replace(/^# .*\n+/, '')
      .replaceAll('`pnpm check-design`', 'The `check-design` script')
      .replace(
        '`catalog.json` lists what each theme is good for and not for.',
        'The theme of this project is already chosen.',
      ),
    check: read('packages/check/dist/check.mjs'),
    look: read('packages/look/dist/look.mjs'),
    themeScript: themeScript(read('registry/lib/theme-script.ts')),
  }
}
