// @vitest-environment node
import { globSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { build, type Rollup } from 'vite'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => vi.unstubAllEnvs())

/**
 * A project that imports a part and does not use it must not send it to people. `export const Dialog =
 * Primitive.Root` breaks that: bundlers then keep the whole dialog. A function does not, and neither does a
 * call marked with @__PURE__.
 */
it('a part that nobody uses leaves nothing behind', async () => {
  // A test runs in development mode, where nearly everything stays.
  vi.stubEnv('NODE_ENV', 'production')
  const root = resolve(import.meta.dirname, '../..')
  const files = globSync('registry/{components,lib,hooks}/**/*.{ts,tsx}', { cwd: root }).filter((f) =>
    /^export /m.test(readFileSync(join(root, f), 'utf8')),
  )
  expect(files.length).toBeGreaterThan(300)
  const entry = files.map((f, i) => `import * as p${i} from ${JSON.stringify(join(root, f))}`).join('\n')
  const out = (await build({
    root,
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: { '@': join(root, 'registry') } },
    build: {
      write: false,
      minify: true,
      lib: { entry: 'unused', formats: ['es'] },
      rollupOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/] },
    },
    plugins: [
      {
        name: 'unused',
        enforce: 'pre',
        resolveId: (id) => (/(^|[\\/])unused$/.test(id) ? '\0unused' : null),
        load: (id) => (id === '\0unused' ? `${entry}\nconsole.log(1)` : null),
      },
    ],
  })) as Rollup.RollupOutput[]
  const left = out
    .flatMap((o) => o.output)
    .flatMap((c) => (c.type === 'chunk' ? Object.entries(c.modules) : []))
    .filter(([id]) => id !== '\0unused')
    .map(([id, m]) => ({ id: id.replaceAll('\\', '/'), size: m.code?.trim().length ?? 0 }))
    .filter((m) => m.size > 0)
  // Plain data, such as the words of a sample page, may stay. A package may not.
  expect(
    left.filter((m) => m.id.includes('node_modules')).map((m) => m.id.split('node_modules/').pop()),
  ).toEqual([])
  expect(left.filter((m) => m.size > 4500).map((m) => `${m.id} ${m.size}`)).toEqual([])
})
