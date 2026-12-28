import { describe, expect, it } from 'vitest'
import { buildTheme, contrast, type Oklch, themes, typeScale } from '../packages/tokens/src/index.ts'

const read = (v: string | undefined): Oklch => {
  const m = v?.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/)
  if (!m) throw new Error(`not a colour: ${v}`)
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) }
}

/** Text and the surfaces it may sit on. WCAG AA asks for 4.5. */
const TEXT: [string, string[]][] = [
  ['foreground', ['background', 'sunken', 'card', 'popover', 'muted', 'accent', 'panel', 'selection']],
  ['muted-foreground', ['background', 'sunken', 'card', 'popover', 'muted', 'panel', 'accent']],
  ['primary-foreground', ['primary', 'primary-hover']],
  ['secondary-foreground', ['secondary', 'secondary-hover']],
  ['brand-foreground', ['brand', 'brand-hover']],
  ['active-foreground', ['active']],
  ['brand-text', ['background', 'sunken', 'card', 'panel', 'brand-soft', 'brand-soft-hover']],
  ...['success', 'warning', 'destructive', 'info'].flatMap((s): [string, string[]][] => [
    [`${s}-foreground`, [s, `${s}-hover`]],
    [`${s}-text`, ['background', 'card', 'panel', `${s}-soft`]],
  ]),
]

describe.each(themes.flatMap((t) => [['light', t] as const, ['dark', t] as const]))('%s %#', (mode, spec) => {
  const tokens = buildTheme(spec)[mode]

  it(`${spec.id}: all text is readable`, () => {
    const bad = TEXT.flatMap(([text, surfaces]) =>
      surfaces.flatMap((s) => {
        const ratio = contrast(read(tokens[text]), read(tokens[s]))
        return ratio < 4.5 ? [`${text} on ${s}: ${ratio.toFixed(2)}`] : []
      }),
    )
    expect(bad).toEqual([])
  })

  it(`${spec.id}: control outlines and focus rings can be seen`, () => {
    const bad = ['input', 'ring', 'active'].flatMap((line) =>
      ['background', 'card', 'panel'].flatMap((s) => {
        const ratio = contrast(read(tokens[line]), read(tokens[s]))
        return ratio < 3 ? [`${line} on ${s}: ${ratio.toFixed(2)}`] : []
      }),
    )
    expect(bad).toEqual([])
  })
})

describe('type scale', () => {
  it.each(themes.map((t) => [t.id, t] as const))('%s grows at every step', (_, spec) => {
    const sizes = typeScale(spec).map((s) => s.size)
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
    expect(new Set(sizes).size).toBe(sizes.length)
    expect(sizes[0]).toBeGreaterThanOrEqual(12)
  })
})
