/** Bundles the page tool into one file that runs anywhere Node does. Run with `pnpm generate`. */
import { join } from 'node:path'
import { build } from 'esbuild'

const root = join(import.meta.dirname, '../..')
await build({
  absWorkingDir: root,
  entryPoints: ['packages/look/bin/look.ts'],
  outfile: 'packages/look/dist/look.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  charset: 'utf8',
  banner: {
    js: '// Kulfi UI page tool. Built from packages/look, so change it there. MIT, Mehul Kumar.',
  },
})
console.log('look: packages/look/dist/look.mjs')
