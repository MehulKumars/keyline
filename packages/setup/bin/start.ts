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

interface Part {
  name: string
  source: string
  needs: string[]
  packages: string[]
}

const root = join(import.meta.dirname, '../../..')
const read = (path: string) => readFileSync(path, 'utf8')
const json = (path: string) => JSON.parse(read(path))

/** registry/components/ui/button.tsx is imported as @/components/ui/button. */
const address = (part: Part) => part.source.replace(/^registry\//, '@/').replace(/\.tsx?$/, '')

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

  // 2. The parts those pages import, and the parts these need.
  const catalog = json(join(root, 'catalog.json')).parts as Part[]
  const wanted = new Map<string, Part>()
  const take = (part: Part | undefined, why: string) => {
    if (!part) throw new Error(`${why} is not in catalog.json`)
    if (wanted.has(part.name)) return
    wanted.set(part.name, part)
    for (const name of part.needs)
      take(
        catalog.find((p) => p.name === name),
        name,
      )
  }
  for (const file of files(join(dir, 'src'), /\.tsx?$/))
    for (const [, from] of read(join(dir, 'src', file)).matchAll(
      /from '(@\/(?:components|lib|hooks)\/[^']+)'/g,
    ))
      take(
        catalog.find((p) => address(p) === from),
        from as string,
      )
  for (const part of wanted.values()) {
    const to = join(dir, part.source.replace(/^registry\//, 'src/'))
    mkdirSync(dirname(to), { recursive: true })
    cpSync(join(root, part.source), to)
  }

  // 3. Their packages, in the versions Keyline is tested with.
  const versions = json(join(root, 'package.json')).dependencies as Record<string, string>
  const pkg = json(join(dir, 'package.json'))
  delete pkg.keyline
  pkg.name = basename(dir)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
  for (const name of [...wanted.values()].flatMap((p) => p.packages))
    pkg.dependencies[name] ??= versions[name]
  pkg.dependencies = Object.fromEntries(Object.entries(pkg.dependencies).sort(([a], [b]) => (a < b ? -1 : 1)))
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)

  // 4. Icons and the share picture, from the name in content.ts and the mark, or a monogram without one.
  const { site } = await import(pathToFileURL(join(dir, 'src/content.ts')).href)
  const drawn = join(dir, 'src/mark.svg')
  const mark = existsSync(drawn) ? read(drawn) : undefined
  const brand = makeKit({ name: site.name, mark, description: site.description, url: site.url, theme })
  mkdirSync(join(dir, 'public'), { recursive: true })
  for (const [name, body] of brand.files)
    if (name !== 'head.html') writeFileSync(join(dir, 'public', name), body)
  const page = join(dir, 'index.html')
  writeFileSync(page, read(page).replace('<!-- icons -->', String(brand.files.get('head.html')).trim()))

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
    `Made ${relative('.', dir) || '.'} from "${kind}" with the theme ${theme} and ${wanted.size} parts.\n` +
      `The words are an example. ${todo} places in src/content.ts are marked TODO.\n\n` +
      `  cd ${relative('.', dir) || '.'} && npm install\n  npm run dev`,
  )
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
