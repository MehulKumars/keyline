// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

/**
 * People install with the shadcn tool, which writes our styles into their CSS file by its own rules. This runs the
 * tool's own writer, so that an item it cannot take is found here and not by them.
 */
const root = join(import.meta.dirname, '../..')
const tool = import.meta.resolve('shadcn')
const registry = import.meta.resolve('@shadcn/registry/internal/updaters/update-css', tool)
const { transformCss } = (await import(registry)) as {
  transformCss: (css: string, add: Record<string, unknown>) => Promise<string>
}

type Item = { name: string; css?: Record<string, unknown> }
const items = (JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8')) as { items: Item[] }).items
const styled = items.filter((i): i is Item & { css: Record<string, unknown> } => !!i.css)

describe('the shadcn tool can install', () => {
  it('finds items with styles', () => expect(styled.length).toBeGreaterThan(9))

  it.each(styled.map((i) => [i.name, i.css] as const))('%s', async (_, css) => {
    const written = await transformCss('@import "tailwindcss";\n', css)
    const sheet = postcss.parse(written)
    const has = (test: (name: string, params: string) => boolean) => {
      let found = false
      sheet.walkAtRules((r) => {
        found ||= test(r.name, r.params)
      })
      return found
    }
    // Whatever we ask for is there afterwards.
    for (const key of Object.keys(css)) {
      const [, name, params = ''] = /^\s*@([\w-]+)\s*(.*)$/.exec(key) ?? []
      if (name && name !== 'keyframes')
        expect(
          has((n, p) => n === name && p.replaceAll('"', '') === params.replaceAll('"', '')),
          key,
        ).toBe(true)
    }
  })
})
