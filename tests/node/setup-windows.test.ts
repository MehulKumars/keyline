// @vitest-environment node
/** Runs setup with the path functions of Windows, where `join('src', 'keyline')` gives `src\keyline`. */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname } from 'node:path'
import { expect, it, vi } from 'vitest'

vi.mock('node:path', async (original) => {
  const real = await original<typeof import('node:path')>()
  const full = real.posix.isAbsolute
  // Full paths have to work on this disk. The ones inside the project are made the Windows way.
  const windows = {
    join: (...p: string[]) =>
      full(p[0] ?? '') ? real.posix.join(...p.map((s) => s.replaceAll('\\', '/'))) : real.win32.join(...p),
    dirname: (p: string) => (full(p) ? real.posix.dirname(p) : real.win32.dirname(p)),
    relative: (a: string, b: string) => (full(a) ? real.posix.relative(a, b) : real.win32.relative(a, b)),
  }
  return { ...real, ...windows, default: { ...real, ...windows } }
})
const { load } = await import('../../packages/setup/src/load.ts')
const { main } = await import('../../packages/setup/src/main.ts')

const root = `${import.meta.dirname}/../..`
const kit = load(root)
const all = (dir: string) =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => [`${e.parentPath}/${e.name}`, readFileSync(`${e.parentPath}/${e.name}`, 'latin1')]),
  )

it.each([
  ['Vite', 'src/index.css', { devDependencies: { vite: '8.0.0' }, dependencies: { react: '19.0.0' } }],
  ['Next', 'app/globals.css', { dependencies: { next: '16.0.0', react: '19.0.0' } }],
])('%s: a second run takes nothing away', (_, css, pkg) => {
  const dir = mkdtempSync(`${tmpdir()}/windows-`)
  mkdirSync(`${dir}/${dirname(css)}`, { recursive: true })
  writeFileSync(`${dir}/package.json`, JSON.stringify(pkg, null, 2))
  writeFileSync(`${dir}/${css}`, '@import "tailwindcss";\n')
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  expect(main(kit, ['--theme', 'primer', '--dir', dir])).toBe(0)
  const first = all(dir)
  expect(Object.keys(first)).toContain(`${dir}/${dirname(css)}/keyline/theme.css`)
  expect(main(kit, ['--dir', dir])).toBe(0)
  expect(log.mock.lastCall?.[0]).not.toMatch(/\\/)
  log.mockRestore()
  expect(all(dir)).toEqual(first)
})
