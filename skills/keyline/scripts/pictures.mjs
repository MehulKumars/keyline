#!/usr/bin/env node
/**
 * Takes four pictures of a page to look at: phone and desktop, light and dark.
 *
 *   node pictures.mjs http://localhost:5173 [more addresses] [--out shots]
 *
 * Needs Playwright in the project (npm install -D @playwright/test) and a browser
 * (npx playwright install chromium, or CHROME_PATH pointing at one).
 */
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
const at = args.indexOf('--out')
const out = at < 0 ? 'shots' : args.splice(at, 2)[1]
if (!args.length || !out) {
  console.error('Give the address of the page: node pictures.mjs http://localhost:5173 [--out shots]')
  process.exit(2)
}

const from = createRequire(join(process.cwd(), 'package.json'))
let chromium
for (const name of ['@playwright/test', 'playwright', 'playwright-core']) {
  try {
    const mod = await import(pathToFileURL(from.resolve(name)).href)
    chromium = mod.chromium ?? mod.default?.chromium
    break
  } catch {}
}
if (!chromium) {
  console.error('Playwright is not in this project. Run: npm install -D @playwright/test')
  process.exit(2)
}

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
let wrong = false
for (const url of args) {
  const { protocol, pathname } = new URL(url)
  const place = protocol === 'file:' ? pathname.split('/').at(-1) : pathname
  const name = place.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'
  for (const [size, width, height] of [
    ['phone', 390, 844],
    ['desktop', 1440, 900],
  ])
    for (const mode of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: mode })
      page.on('pageerror', (e) => {
        wrong = true
        console.error(`${name} ${size} ${mode}: ${e.message}`)
      })
      await page.goto(url, { waitUntil: 'networkidle' })
      await page.evaluate(async (dark) => {
        document.documentElement.classList.toggle('dark', dark)
        await document.fonts.ready
      }, mode === 'dark')
      await page.waitForTimeout(400)
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) {
        wrong = true
        console.error(`${name} ${size}: scrolls sideways by ${over}px`)
      }
      const path = join(out, `${name}-${size}-${mode}.png`)
      await page.screenshot({ path, fullPage: true })
      console.log(path)
      await page.close()
    }
}
await browser.close()
process.exit(wrong ? 1 : 0)
