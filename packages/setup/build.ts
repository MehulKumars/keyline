/** Bundles the setup, the themes, the parts index and the checker into one file. Runs with `pnpm generate`. */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { build } from 'esbuild'
import { load } from './src/load.ts'

const root = join(import.meta.dirname, '../..')
const { outputFiles } = await build({
  absWorkingDir: root,
  entryPoints: ['packages/setup/src/main.ts'],
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  charset: 'utf8',
})
const kit = load(root)

// The demo page without a framework gets exactly the files that setup writes into a plain project.
const demo = join(root, 'apps/docs/public/plain')
const rose = kit.themes.find((t) => t.id === 'rose')
rmSync(demo, { recursive: true, force: true })
mkdirSync(demo, { recursive: true })
writeFileSync(join(demo, 'fonts.css'), `${rose?.fontFaces ?? ''}\n`)

// The fonts lie next to the bundle, so that setup works from a fresh clone without an install.
const fontHome = join(import.meta.dirname, 'dist/fonts')
rmSync(fontHome, { recursive: true, force: true })
for (const theme of kit.themes)
  for (const [, name, file] of theme.fontFaces.matchAll(/url\(\.\/fonts\/([^/]+)\/([^)]+)\)/g))
    for (const home of theme === rose ? [fontHome, join(demo, 'fonts')] : [fontHome]) {
      const source = join(root, 'node_modules/@fontsource-variable', name as string)
      mkdirSync(join(home, name as string), { recursive: true })
      copyFileSync(join(source, 'files', file as string), join(home, name as string, file as string))
      copyFileSync(join(source, 'LICENSE'), join(home, name as string, 'LICENSE'))
    }
writeFileSync(join(demo, 'theme.css'), rose?.css ?? '')
writeFileSync(join(demo, 'base.css'), kit.plainBase)
writeFileSync(join(demo, 'classes.css'), kit.classes)

const rows = Object.entries(kit).map(([key, value]) =>
  Array.isArray(value)
    ? `  ${key}: [\n${value.map((v) => `    ${JSON.stringify(v)},`).join('\n')}\n  ],`
    : `  ${key}: ${JSON.stringify(value)},`,
)
const file = `#!/usr/bin/env node
// Kulfi UI setup. Built from packages/setup by \`pnpm generate\`. MIT, Mehul Kumar.
${outputFiles[0]?.text.replace(/export \{[\s\S]*?\};?\s*$/, '').trim()}
const kit = {
${rows.join('\n')}
}
process.exitCode = main(kit, process.argv.slice(2), import.meta.dirname + '/fonts')
`
const out = join(import.meta.dirname, 'dist/setup.mjs')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, file)
console.log(`setup: packages/setup/dist/setup.mjs, ${Math.round(file.length / 1024)} kB`)
