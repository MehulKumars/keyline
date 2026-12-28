/**
 * Puts 'use client' at the top of every part that needs a browser, so parts work in Next.js and
 * other frameworks with server components. Runs with `pnpm generate`, so nobody has to remember it.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '../registry')
const LINE = "'use client'\n\n"
/** Packages that use React context, plus hooks, own context and event handlers. */
const NEEDS =
  /from '(?:@base-ui\/react|motion\/react|recharts|@phosphor-icons\/react)|\buse[A-Z]\w*\(|\bcreateContext\b|\bon[A-Z]\w+=\{/

let added = 0
for (const folder of ['components', 'hooks', 'lib'])
  for (const file of readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })) {
    if (!/\.tsx?$/.test(file)) continue
    const path = join(root, folder, file)
    const code = readFileSync(path, 'utf8')
    if (
      code.startsWith("'use client'") ||
      !NEEDS.test(code.replace(/^\s*\*.*$|\/\/.*$|import type .*$/gm, ''))
    )
      continue
    writeFileSync(path, LINE + code)
    added++
  }
console.log(added ? `client lines: added to ${added} files` : 'client lines: all there')
