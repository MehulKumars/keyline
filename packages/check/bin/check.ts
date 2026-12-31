#!/usr/bin/env node
/** node check.mjs [paths] [--json] [--rules] */
import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { check, EXTENSIONS, passed, report, rules } from '../src/index.ts'

const HELP = `Finds what breaks the Kulfi UI design rules.

  check-design [paths]   files or folders, the current folder when left out
  --json                 the same as data
  --rules                list the rules

Skip a line with a comment that says why: // design-ok: photo needs a fixed scrim
Skip a file with: design-ok-file: why`

const SKIP = /^(node_modules|dist|build|out|coverage|vendor|shots|target)$|^\./
const UI = [
  'src/components/ui',
  'components/ui',
  'app/components/ui',
  'src/lib/components/ui',
  'registry/components/ui',
]

/** Another repository inside this one, such as a clone of Kulfi UI, is not this project's design. */
const foreign = (path: string) => path !== '.' && existsSync(join(path, '.git'))

function walk(path: string, found: string[], top = true) {
  // A link to nothing is no file, and a linked folder can lead back here.
  if (!top && lstatSync(path).isSymbolicLink() && (!existsSync(path) || statSync(path).isDirectory())) return
  if (statSync(path).isDirectory()) {
    if (!top && foreign(path)) return
    for (const name of readdirSync(path).sort()) if (!SKIP.test(name)) walk(join(path, name), found, false)
  } else if (EXTENSIONS.includes(extname(path).slice(1)) && !/\.(gen|min|test|spec)\./.test(basename(path)))
    found.push(path)
}

/** A project can keep its parts elsewhere and say so in components.json. */
function chosen(dir: string): string[] {
  try {
    const { ui } = JSON.parse(readFileSync(join(dir, 'components.json'), 'utf8')).aliases
    const path = String(ui).replace(/^[@~]\//, '')
    return [join(dir, 'src', path), join(dir, path)]
  } catch {
    return []
  }
}

/** Looks upwards from a file for the folder that holds the project's own parts. */
const known = new Map<string, string[]>()
/** Folders that hold the project's own parts. Raw elements have to live somewhere. */
const homes = new Set<string>()
function partsNear(dir: string): string[] {
  const hit = known.get(dir)
  if (hit) return hit
  const ui = [...chosen(dir), ...UI.map((p) => join(dir, p))].find(existsSync)
  if (ui) homes.add(resolve(ui))
  const up = dirname(dir)
  const parts = ui
    ? readdirSync(ui).map((f) => f.replace(/\.\w+$/, ''))
    : up === dir || existsSync(join(dir, '.git'))
      ? []
      : partsNear(up)
  known.set(dir, parts)
  return parts
}

const args = process.argv.slice(2)
const flags = args.filter((a) => a.startsWith('-'))
const unknown = flags.filter((f) => !['--json', '--rules', '--help', '-h'].includes(f))
if (unknown.length) {
  console.error(`Unknown option ${unknown[0]}\n\n${HELP}`)
  process.exit(2)
}
if (flags.includes('--help') || flags.includes('-h')) {
  console.log(HELP)
  process.exit(0)
}
if (flags.includes('--rules')) {
  console.log(rules.map((r) => `${r.id.padEnd(18)}${r.level.padEnd(7)}${r.fix}`).join('\n'))
  process.exit(0)
}

const paths = args.filter((a) => !a.startsWith('-'))
const files: string[] = []
for (const p of paths.length ? paths : ['.']) {
  if (!existsSync(p)) {
    console.error(`${p} does not exist`)
    process.exit(2)
  }
  walk(p, files)
}
if (!files.length) {
  console.error(
    `Nothing to check: there are no ${EXTENSIONS.join(', ')} files in ${paths.join(', ') || 'this folder'}.`,
  )
  process.exit(2)
}
const results = [...new Set(files)].map((f) => {
  const dir = dirname(resolve(f))
  const parts = partsNear(dir)
  return check(readFileSync(f, 'utf8'), relative('.', f) || f, { parts: homes.has(dir) ? [] : parts })
})
if (flags.includes('--json'))
  console.log(
    JSON.stringify(
      { passed: passed(results), files: files.length, results: results.filter((r) => r.findings.length) },
      null,
      2,
    ),
  )
else console.log(report(results))
process.exitCode = passed(results) ? 0 : 1
