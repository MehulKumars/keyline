/**
 * Reads registry/meta/*.json and the source files, then writes everything that lists parts:
 * registry.json (shadcn CLI), catalog.json (docs, MCP, checker), llms.txt and the index in AGENTS.md.
 * Dependencies are read from the imports, so they cannot go out of date.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { themes } from '../packages/tokens/src/themes.ts'
import { exportsOf, importsOf, packageOf } from './imports.ts'
import { props } from './props.ts'

export interface PartMeta {
  name: string
  title: string
  kind: 'ui' | 'motion' | 'background' | 'illustration' | 'block' | 'page' | 'hook' | 'lib'
  group: string
  summary: string
  useWhen: string[]
  avoidWhen: string[]
  rules?: string[]
  keywords: string[]
  /** The theme a demo was drawn for, by demo name or `*` for all: "folio", "nightshift dark". */
  looks?: Record<string, string>
  /** Extra source files that belong to this part, relative to registry/. */
  files?: string[]
}

export interface Part extends PartMeta {
  source: string
  demo: string | null
  demos: string[]
  exports: string[]
  /** One line per exported component that has props of its own. */
  props: string
  needs: string[]
  packages: string[]
}

const OWNER = 'MehulKumars/keyline'
const root = join(import.meta.dirname, '..')
const at = (...p: string[]) => join(root, ...p)
const read = (p: string) => readFileSync(at(p), 'utf8')
/** What this repository has installed, and so what a part may ask a project to install. */
const installed = new Set(Object.keys(JSON.parse(read('package.json')).dependencies))

const HOME: Record<PartMeta['kind'], string> = {
  ui: 'components/ui',
  motion: 'components/motion',
  background: 'components/backgrounds',
  illustration: 'components/illustrations',
  block: 'components/blocks',
  page: 'components/pages',
  hook: 'hooks',
  lib: 'lib',
}
const ORDER = Object.keys(HOME) as PartMeta['kind'][]
const TYPE: Record<PartMeta['kind'], string> = {
  ui: 'registry:ui',
  motion: 'registry:component',
  background: 'registry:component',
  illustration: 'registry:component',
  block: 'registry:block',
  page: 'registry:block',
  hook: 'registry:hook',
  lib: 'registry:lib',
}

const problems: string[] = []
const metas = readdirSync(at('registry/meta'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => {
    const m = JSON.parse(read(`registry/meta/${f}`)) as PartMeta
    if (`${m.name}.json` !== f) problems.push(`${f}: name must match the file name`)
    for (const key of ['title', 'group', 'summary'] as const)
      if (!m[key]) problems.push(`${f}: ${key} is missing`)
    for (const key of ['useWhen', 'avoidWhen', 'keywords'] as const)
      if (!m[key]?.length) problems.push(`${f}: ${key} is empty`)
    return m
  })

const mainFile = (m: PartMeta) => {
  const tsx = `${HOME[m.kind]}/${m.name}.tsx`
  return existsSync(at('registry', tsx)) ? tsx : `${HOME[m.kind]}/${m.name}.ts`
}

/** Which part owns a file, so an import of `@/lib/cn` becomes a dependency on `cn`. */
const owner = new Map<string, string>()
for (const m of metas)
  for (const f of [mainFile(m), ...(m.files ?? [])]) owner.set(f.replace(/\.tsx?$/, ''), m.name)

function scan(files: string[], self: string) {
  const needs = new Set<string>()
  const packages = new Set<string>()
  for (const f of files) {
    if (!/\.tsx?$/.test(f)) continue
    const code = read(`registry/${f}`)
    for (const spec of importsOf(code)) {
      if (spec.startsWith('@/')) {
        const o = owner.get(spec.slice(2).replace(/\.tsx?$/, ''))
        if (!o) problems.push(`${f}: imports ${spec}, but no part owns that file`)
        else if (o !== self) needs.add(o)
      } else if (spec.startsWith('.')) problems.push(`${f}: use @/ imports, not ${spec}`)
      else {
        const pkg = packageOf(spec)
        if (['react', 'react-dom'].includes(pkg)) continue
        if (!installed.has(pkg)) problems.push(`${f}: imports ${pkg}, which is not in package.json`)
        packages.add(pkg)
      }
    }
    if (
      /#[0-9a-f]{3,8}\b(?![^\n]*allow-raw)/i.test(
        code.replace(/href="#[^"]*"/g, '').replace(/url\(#[^)]*\)/g, ''),
      ) &&
      m_isUi(f)
    )
      problems.push(`${f}: has a raw hex colour. Use a token`)
  }
  return { needs: [...needs].sort(), packages: [...packages].sort() }
}
const m_isUi = (f: string) => /components\/(ui|blocks|pages|motion)\//.test(f)

const parts: Part[] = metas
  .map((m) => {
    const source = mainFile(m)
    if (!existsSync(at('registry', source))) {
      problems.push(`${m.name}: ${source} does not exist`)
      return null
    }
    const demo = `demos/${m.name}.tsx`
    const hasDemo = existsSync(at('registry', demo))
    if (!hasDemo && !['lib', 'hook'].includes(m.kind)) problems.push(`${m.name}: registry/${demo} is missing`)
    const files = [source, ...(m.files ?? [])]
    return {
      ...m,
      source: `registry/${source}`,
      demo: hasDemo ? `registry/${demo}` : null,
      demos: hasDemo ? exportsOf(read(`registry/${demo}`)) : [],
      exports: exportsOf(read(`registry/${source}`)),
      props: files
        .filter((f) => f.endsWith('.tsx'))
        .flatMap((f) =>
          props(read(`registry/${f}`), (path) => {
            const file = [`registry/${path}.tsx`, `registry/${path}.ts`].find((x) => existsSync(at(x)))
            return file ? read(file) : ''
          }),
        )
        .join('\n'),
      ...scan(files, m.name),
    }
  })
  .filter((p): p is Part => p !== null)
  .sort(
    (a, b) =>
      ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) ||
      a.group.localeCompare(b.group) ||
      a.name.localeCompare(b.name),
  )

if (problems.length) {
  console.error(`registry: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}

const target = (f: string) => {
  const [head, ...rest] = f.split('/')
  if (head === 'components')
    return rest[0] === 'ui' ? `@ui/${rest.slice(1).join('/')}` : `@components/${rest.join('/')}`
  return `@${head}/${rest.join('/')}`
}

const extra = existsSync(at('registry/items.gen.json')) ? JSON.parse(read('registry/items.gen.json')) : []
const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'keyline',
  homepage: 'https://mehulkumars.github.io/keyline',
  items: [
    ...extra,
    ...parts.map((p) => ({
      name: p.name,
      type: TYPE[p.kind],
      title: p.title,
      description: p.summary,
      categories: [p.group.toLowerCase().replaceAll(' ', '-')],
      ...(p.packages.length && { dependencies: p.packages }),
      ...(p.needs.length && { registryDependencies: p.needs.map((n) => `${OWNER}/${n}`) }),
      files: [p.source.replace('registry/', ''), ...(p.files ?? [])].map((f) => ({
        path: `registry/${f}`,
        type: f.startsWith('lib/')
          ? 'registry:lib'
          : f.startsWith('hooks/')
            ? 'registry:hook'
            : TYPE[p.kind] === 'registry:block'
              ? 'registry:component'
              : TYPE[p.kind],
        target: target(f),
      })),
    })),
  ],
}
writeFileSync(at('registry.json'), `${JSON.stringify(registry, null, 2)}\n`)
writeFileSync(
  at('catalog.json'),
  `${JSON.stringify({ themes: themes.map(({ id, title, look, goodFor, notFor, leads }) => ({ id, title, look, goodFor, notFor, leads })), parts }, null, 2)}\n`,
)

const LABEL: Record<PartMeta['kind'], string> = {
  ui: 'Components',
  motion: 'Motion',
  background: 'Backgrounds',
  illustration: 'Illustrations',
  block: 'Blocks (page sections)',
  page: 'Pages (whole screens)',
  hook: 'Hooks',
  lib: 'Helpers',
}
const indexOf = (line: (p: Part) => string) =>
  ORDER.map((kind) => {
    const list = parts.filter((p) => p.kind === kind)
    if (!list.length) return ''
    const groups = [...new Set(list.map((p) => p.group))]
    return `### ${LABEL[kind]}\n\n${groups
      .map(
        (g) =>
          `**${g}**\n${list
            .filter((p) => p.group === g)
            .map(line)
            .join('\n')}`,
      )
      .join('\n\n')}`
  })
    .filter(Boolean)
    .join('\n\n')

const short = (p: Part) => `- \`${p.name}\`: ${p.summary}`
const long = (p: Part) =>
  [
    short(p),
    ...p.props
      .split('\n')
      .filter(Boolean)
      .map((l) => `  - ${l}`),
  ].join('\n')

/** Only names, because AGENTS.md is read in every session. What each part does stands in llms.txt. */
const nameIndex = () =>
  ORDER.map((kind) => {
    const list = parts.filter((p) => p.kind === kind)
    const groups = [...new Set(list.map((p) => p.group))]
    return list.length
      ? `### ${LABEL[kind]}\n\n${groups
          .map(
            (g) =>
              `- ${g}: ${list
                .filter((p) => p.group === g)
                .map((p) => `\`${p.name}\``)
                .join(', ')}`,
          )
          .join('\n')}`
      : ''
  })
    .filter(Boolean)
    .join('\n\n')

// The skill's list carries what each part does and its props.
for (const [file, index] of [
  ['AGENTS.md', nameIndex()],
  ['skills/keyline/references/parts.md', indexOf(long)],
] as const) {
  if (!existsSync(at(file))) continue
  const text = read(file)
  // As a function, because a price such as $29 in a summary means something in a replacement text.
  const next = text.replace(
    /(<!-- parts:start -->)[\s\S]*(<!-- parts:end -->)/,
    (_, start, end) => `${start}\n${index}\n${end}`,
  )
  if (next !== text) writeFileSync(at(file), next)
}

writeFileSync(
  at('llms.txt'),
  `# Keyline

> A themeable design system and React parts library (React, Tailwind 4, Base UI, Motion). Find a part below by what it does, then put its name in place of NAME.

- The design rules, read them first: https://raw.githubusercontent.com/${OWNER}/main/DESIGN.md
- When to use a part and when not: https://raw.githubusercontent.com/${OWNER}/main/registry/meta/NAME.json
- A working example: https://raw.githubusercontent.com/${OWNER}/main/registry/demos/NAME.tsx
- Install: \`npx shadcn@latest add ${OWNER}/NAME\`

${ORDER.map((kind) => {
  const list = parts.filter((p) => p.kind === kind)
  return list.length ? `## ${LABEL[kind]}\n\n${list.map((p) => `- ${p.name}: ${p.summary}`).join('\n')}` : ''
})
  .filter(Boolean)
  .join('\n\n')}
`,
)
console.log(
  `registry: ${parts.length} parts (${ORDER.map((k) => [k, parts.filter((p) => p.kind === k).length] as const)
    .filter(([, n]) => n)
    .map(([k, n]) => `${n} ${k}`)
    .join(', ')})`,
)
