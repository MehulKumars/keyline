/** Bundles the checker into one file that runs anywhere Node does. Run with `pnpm generate`. */
import { join } from 'node:path'
import { build } from 'esbuild'

const root = join(import.meta.dirname, '../..')
await build({
  absWorkingDir: root,
  entryPoints: ['packages/check/bin/check.ts'],
  outfile: 'packages/check/dist/check.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  charset: 'utf8',
  banner: {
    js: '// Millwork design checker. Built from packages/check, so change it there. MIT, Mehul Kumar.',
  },
})
console.log('check: packages/check/dist/check.mjs')
