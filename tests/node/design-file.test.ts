// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, fromHex } from '../../packages/tokens/src/color.ts'
import { themes } from '../../packages/tokens/src/themes.ts'

describe.each(themes.map((t) => t.id))('the DESIGN.md of %s', (id) => {
  const text = readFileSync(join(import.meta.dirname, `../../packages/tokens/dist/design/${id}.md`), 'utf8')
  const head = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? ''
  const colour = (mode: string, name: string) => {
    const part = head.slice(head.indexOf(`\n  ${mode}:\n`))
    return fromHex(new RegExp(`\\n {4}${name}: "(#[\\da-f]{6})"`).exec(part)?.[1] ?? '')
  }

  it('begins with values and not with names of variables', () => {
    expect(head).toMatch(/^version: alpha\nname: Kulfi UI /)
    expect(head).not.toMatch(/var\(|oklch|undefined|NaN/)
  })
  it('holds colours that can be read on each other', () => {
    for (const mode of ['light', 'dark'])
      for (const [ink, paper] of [
        ['foreground', 'background'],
        ['muted-foreground', 'background'],
        ['primary-foreground', 'primary'],
        ['brand-text', 'brand-soft'],
        ['destructive-text', 'destructive-soft'],
      ] as const)
        expect(contrast(colour(mode, ink), colour(mode, paper)), `${mode} ${ink}`).toBeGreaterThan(4.4)
  })
  it('has the sections of the standard, in its order', () => {
    const titles = [...text.matchAll(/^## (.*)$/gm)].map((m) => m[1] as string)
    const order = [
      'Overview',
      'Colors',
      'Typography',
      'Layout',
      'Elevation & Depth',
      'Shapes',
      'Components',
      "Do's and Don'ts",
    ]
    expect(titles.filter((t) => order.includes(t))).toEqual(order)
  })
})
