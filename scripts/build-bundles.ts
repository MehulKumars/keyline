/** Builds the single-file tools, in the order they depend on each other. Runs last in `pnpm generate`. */
import { existsSync } from 'node:fs'
import { join } from 'node:path'

for (const name of ['check', 'look', 'mcp', 'setup']) {
  const file = join(import.meta.dirname, '../packages', name, 'build.ts')
  if (existsSync(file)) await import(file)
}
