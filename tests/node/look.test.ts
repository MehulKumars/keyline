// @vitest-environment node
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Browser } from '@playwright/test'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { findPlaywright, look, openBrowser, report } from '../../packages/look/src/index.ts'

const page = (name: string) => pathToFileURL(join(import.meta.dirname, '../pages', name)).href
let browser: Browser | null = null
beforeAll(async () => {
  const chromium = await findPlaywright()
  browser = chromium && (await openBrowser(chromium).catch(() => null))
}, 60_000)
afterAll(() => browser?.close())

/** Computers without a browser skip this. The checks on GitHub have one. */
const inBrowser = (name: string, run: (b: Browser) => Promise<void>) =>
  it(name, async ({ skip }) => (browser ? run(browser) : skip('no browser here')), 90_000)

describe('the page tool', () => {
  inBrowser('finds what is wrong with a page', async (b) => {
    const out = mkdtempSync(join(tmpdir(), 'look-'))
    const seen = await look(b, page('wrong.html'), { out, expect: ['Export', 'Add order', 'Total'] })
    const has = (rule: string) => seen.findings.filter((f) => f.rule === rule).map((f) => f.what)
    expect(seen.passed).toBe(false)
    for (const rule of [
      'sideways',
      'overlap',
      'cut-text',
      'covered',
      'low-contrast',
      'nameless',
      'goes-nowhere',
      'broken-text',
      'wrong-sum',
      'broken-picture',
      'no-alt',
      'font-missing',
      'headline',
      'heading-jump',
      'head',
      'no-focus',
      'near-miss',
      'empty',
    ])
      expect(has(rule), rule).not.toEqual([])
    // Export is a button. Total stands on the page, but nobody can press it.
    expect(has('missing-control')).toEqual(['“Add order”', '“Total”'])
    // The same fault at three widths is told once.
    expect(has('overlap')).toHaveLength(1)
    const files = readdirSync(out).filter((f) => f.endsWith('.png'))
    expect(files).toContain('wrong-html-phone-marked.png')
    expect(files.sort()).toEqual(seen.pictures.map((p) => p.split(/[\\/]/).at(-1)).sort())
    expect(report(seen.findings)).toContain('it says 9.7, the 2 lines above it make 7.7')
  })

  inBrowser('leaves a good page in peace', async (b) => {
    const seen = await look(b, page('right.html'), { out: false, expect: ['Send van', 'Driver'] })
    expect(seen.findings).toEqual([])
    expect(seen.passed).toBe(true)
    expect(seen.first[0]).toContain('Orders for Friday')
  })
})
