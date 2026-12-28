/**
 * Takes the pictures the docs show for sections, pages, backgrounds and illustrations.
 * Run `pnpm pictures` after adding or changing one, or `pnpm pictures <name>` for a few.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import type { Part } from './build-registry.ts'

const root = join(import.meta.dirname, '..')
const out = join(root, 'apps/docs/public/pictures')
mkdirSync(out, { recursive: true })
const { parts } = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8')) as { parts: Part[] }
const only = process.argv.slice(2)
const list = parts.filter(
  (p) =>
    ['page', 'block', 'background', 'illustration'].includes(p.kind) &&
    (!only.length || only.includes(p.name)),
)

const server = await createServer({
  configFile: join(root, 'apps/docs/vite.config.ts'),
  server: { port: 5178 },
  logLevel: 'error',
})
await server.listen()
const address = server.httpServer?.address()
const port = address && typeof address === 'object' ? address.port : 5178
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.75 })
const small = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1.5 })
const press = await browser.newPage()

let bytes = 0
for (const part of list) {
  const demo = part.demos[0] as string
  const [theme = 'primer', mode = 'light'] = (part.looks?.[demo] ?? part.looks?.['*'] ?? 'primer').split(' ')
  const tab = part.kind === 'illustration' ? small : page
  const wide = part.kind === 'page' || part.kind === 'block'
  const query = new URLSearchParams({ theme, mode, demo, ...(wide && { full: '' }) })
  await tab.goto(`http://localhost:${port}/bench/${part.name}?${query}`, { waitUntil: 'networkidle' })
  await tab.locator('[data-demo] > *').first().waitFor({ state: 'attached', timeout: 30_000 })
  await tab.evaluate(() => document.fonts.ready)
  await tab.waitForTimeout(900)
  const png = (await tab.screenshot()).toString('base64')
  const webp = await press.evaluate(async (data) => {
    const img = new Image()
    img.src = `data:image/png;base64,${data}`
    await img.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height })
    canvas.getContext('2d')?.drawImage(img, 0, 0)
    return canvas.toDataURL('image/webp', 0.8).split(',')[1] as string
  }, png)
  const file = join(out, `${part.name}.webp`)
  writeFileSync(file, Buffer.from(webp, 'base64'))
  bytes += statSync(file).size
}
await browser.close()
await server.close()
console.log(`pictures: ${list.length}, ${Math.round(bytes / 1024)} kB`)
process.exit(0)
