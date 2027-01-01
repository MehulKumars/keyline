/** Copies the parts a screen needs out of the registry, the way the command line puts them into a project. */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'

const from = '../registry',
  to = '.used/kulfi'
rmSync(to, { recursive: true, force: true })
const seen = new Set()
const visit = (file) => {
  for (const [, name] of readFileSync(file, 'utf8').matchAll(/from '@\/([^']+)'/g)) {
    if (seen.has(name)) continue
    seen.add(name)
    const path = [`${name}.tsx`, `${name}.ts`].find((p) => existsSync(join(from, p)))
    mkdirSync(dirname(join(to, path)), { recursive: true })
    cpSync(join(from, path), join(to, path))
    visit(join(from, path))
  }
}
visit('apps/kulfi/index.tsx')
console.log(`${seen.size} files`)
