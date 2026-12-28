#!/usr/bin/env node
/**
 * Makes a new project from a starter: its pages, the parts they use, a theme, fonts and icons.
 *
 *   node packages/setup/bin/start.ts open-source ../blot --theme primer
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { makeKit } from '../../brand/src/index.ts'
import { detect, files } from '../src/detect.ts'
import { load } from '../src/load.ts'
import { plan } from '../src/plan.ts'

const root = join(import.meta.dirname, '../../..')
const read = (path: string) => readFileSync(path, 'utf8')
const json = (path: string) => JSON.parse(read(path))

/** Where `@/components/ui/button` lives in the registry. */
const source = (from: string) =>
  ['.tsx', '.ts'].map((end) => from.replace('@/', 'registry/') + end).find((f) => existsSync(join(root, f)))

async function main() {
  const starters = join(root, 'starters')
  const kinds = readdirSync(starters, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { theme: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  })
  const [kind, folder] = positionals
  if (values.help || !kind || !folder) {
    console.log(
      `Makes a new project.\n\n  node packages/setup/bin/start.ts <kind> <folder> [--theme id]\n\n  kinds   ${kinds.join(', ')}`,
    )
    process.exitCode = values.help ? 0 : 2
    return
  }
  if (!kinds.includes(kind))
    throw new Error(`There is no starter "${kind}". Choose from: ${kinds.join(', ')}`)
  const dir = resolve(folder)
  if (existsSync(dir) && readdirSync(dir).length)
    throw new Error(`${dir} is not empty, so nothing was written.`)

  const kit = load(root)
  const theme = values.theme ?? (json(join(starters, kind, 'package.json')).keyline.theme as string)
  if (!kit.themes.some((t) => t.id === theme))
    throw new Error(`There is no theme "${theme}". Choose from: ${kit.themes.map((t) => t.id).join(', ')}`)

  // 1. The pages.
  mkdirSync(dir, { recursive: true })
  cpSync(join(starters, kind), dir, {
    recursive: true,
    filter: (from) => !/^(node_modules|dist)$/.test(basename(from)),
  })

  // 2. The parts those pages import, and everything these import.
  const parts = new Set<string>()
  const packages = new Set<string>()
  const follow = (file: string) => {
    for (const [, from] of read(file).matchAll(/\bfrom '([^'.][^']*)'/g) as Iterable<[string, string]>) {
      if (!from.startsWith('@/')) {
        packages.add(from.split('/', from.startsWith('@') ? 2 : 1).join('/'))
        continue
      }
      const part = source(from)
      if (!part) throw new Error(`${relative(root, file)} needs ${from}, which is not in registry/`)
      if (parts.has(part)) continue
      parts.add(part)
      follow(join(root, part))
    }
  }
  for (const file of files(join(dir, 'src'), /\.tsx?$/)) follow(join(dir, 'src', file))
  for (const part of parts) {
    const to = join(dir, part.replace(/^registry\//, 'src/'))
    mkdirSync(dirname(to), { recursive: true })
    cpSync(join(root, part), to)
  }

  // 3. Their packages, in the versions Keyline is tested with.
  const versions = json(join(root, 'package.json')).dependencies as Record<string, string>
  const pkg = json(join(dir, 'package.json'))
  delete pkg.keyline
  pkg.name = basename(dir)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
  for (const name of packages) if (versions[name]) pkg.dependencies[name] ??= versions[name]
  pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies).sort(([a], [b]) => (a < b ? -1 : 1)))
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)

  // 4. Icons and the share picture, from the name in content.ts and the mark, or a monogram without one.
  const { site } = await import(pathToFileURL(join(dir, 'src/content.ts')).href)
  const drawn = join(dir, 'src/mark.svg')
  const mark = existsSync(drawn) ? read(drawn) : undefined
  const page = join(dir, 'index.html')
  const html = read(page)
  // A site that is always dark says so on <html>. Its browser bar and share picture are dark too.
  const dark = /<html[^>]*class="dark"/.test(html)
  const brand = makeKit({
    name: site.name,
    mark,
    description: site.description,
    url: site.url,
    theme,
    og: { mode: dark ? 'dark' : undefined },
  })
  const tags = String(brand.files.get('head.html')).trim().split('\n')
  const head = dark
    ? tags
        .filter((tag) => !tag.includes('(prefers-color-scheme: light)'))
        .map((tag) => tag.replace(' media="(prefers-color-scheme: dark)"', ''))
    : tags
  mkdirSync(join(dir, 'public'), { recursive: true })
  for (const [name, body] of brand.files)
    if (name !== 'head.html') writeFileSync(join(dir, 'public', name), body)
  writeFileSync(page, html.replace('<!-- icons -->', head.join('\n    ')))

  // 5. Theme, fonts, the script against a flash, and the rules for agents: the same as setup does.
  const project = detect(dir)
  if (!project) throw new Error(`The starter "${kind}" has no Vite project in it`)
  for (const change of plan(project, kit, theme).changes) {
    const to = join(dir, change.path)
    mkdirSync(dirname(to), { recursive: true })
    writeFileSync(to, change.content)
  }

  const todo = read(join(dir, 'src/content.ts')).match(/TODO/g)?.length ?? 0
  console.log(
    `Made ${relative('.', dir) || '.'} from "${kind}" with the theme ${theme} and ${parts.size} files from Keyline.\n` +
      `The words are an example. ${todo} places in src/content.ts are marked TODO.\n\n` +
      `  cd ${relative('.', dir) || '.'} && npm install\n  npm run dev`,
  )
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
