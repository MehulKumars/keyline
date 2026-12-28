// @vitest-environment node
/** Themes at the edges of what the editor allows, or a little past them. */
import { expect, it } from 'vitest'
import {
  buildTheme,
  measurePairs,
  type ThemeSpec,
  themes,
  typeScale,
} from '../../packages/tokens/src/index.ts'

const base = themes[0] as ThemeSpec
const rem = (v: string | undefined) => Number.parseFloat(v ?? '')

it.each([0, 1, 2, 3, 8, 16, 20])('radius %i: small corners are never rounder than large ones', (radius) => {
  const { shape } = buildTheme({ ...base, radius })
  const steps = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map((s) => rem(shape[`radius-${s}`]))
  expect(steps).toEqual([...steps].sort((a, b) => a - b))
})
it.each([13, 13.5, 14, 18])('body size %d: every text size is its own', (size) => {
  const sizes = typeScale({ ...base, type: { ...base.type, base: size } }).map((s) => s.size)
  expect(sizes[0]).toBeGreaterThanOrEqual(12)
  expect(sizes).toEqual([...new Set(sizes)].sort((a, b) => a - b))
})
it.each([0, 1])('a brand colour of pure black or white can be measured, lightness %i', (l) => {
  const { light, dark } = buildTheme({ ...base, primary: 'brand', brand: { l, c: 0, h: 0 } })
  for (const tokens of [light, dark])
    expect(measurePairs(tokens).filter((p) => p.ratio < p.needs)).toEqual([])
})
