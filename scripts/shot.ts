/**
 * Takes pictures of parts on the bench so they can be looked at.
 *
 *   pnpm shot button                          both modes, Primer
 *   pnpm shot button --themes all             every theme, both modes, one sheet
 *   pnpm shot hero-split --full --width 390   a block at phone width
 *   pnpm shot dialog --click "Archive project"
 *
 * Pictures go to shots/. Starts its own dev server unless --port points at a running one.
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { themes as specs } from '../packages/tokens/src/themes.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    themes: { type: 'string', default: 'primer' },
    modes: { type: 'string', default: 'light,dark' },
    demo: { type: 'string' },
    width: { type: 'string', default: '1200' },
    height: { type: 'string', default: '700' },
    full: { type: 'boolean', default: false },
    click: { type: 'string' },
    hover: { type: 'string' },
    wait: { type: 'string', default: '400' },
    port: { type: 'string' },
    path: { type: 'string' },
  },
})
const root = join(import.meta.dirname, '..')
mkdirSync(join(root, 'shots'), { recursive: true })

const ALL = specs.map((t) => t.id)
const themes = values.themes === 'all' ? ALL : (values.themes as string).split(',')
let port = values.port
let close = async () => {}
if (!port) {
  const server = await createServer({
    configFile: join(root, 'apps/docs/vite.config.ts'),
    server: { port: 5200 + Math.floor(Math.random() * 700) },
    logLevel: 'error',
  })
  await server.listen()
  port = String(server.config.server.port)
  const address = server.httpServer?.address()
  if (address && typeof address === 'object') port = String(address.port)
  close = () => server.close()
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' })
let failed = false
for (const name of positionals.length ? positionals : ['']) {
  for (const theme of themes) {
    for (const mode of (values.modes as string).split(',')) {
      const page = await browser.newPage({
        viewport: { width: Number(values.width), height: Number(values.height) },
        colorScheme: mode as 'light',
      })
      page.on('pageerror', (e) => {
        failed = true
        console.error(`${name}: ${e.message}`)
      })
      page.on('console', (m) => m.type() === 'error' && console.error(`${name}: ${m.text()}`))
      // One slow or broken page must not cost the rest of the run.
      try {
        const query = new URLSearchParams({
          theme,
          mode,
          ...(values.demo && { demo: values.demo }),
          ...(values.full && { full: '' }),
        })
        await page.goto(`http://localhost:${port}${values.path ?? `/bench/${name}`}?${query}`, {
          waitUntil: 'networkidle',
          timeout: 90_000,
        })
        if (!values.path)
          await page.locator('[data-demo] > *').first().waitFor({ state: 'attached', timeout: 30_000 })
        await page.evaluate(() => document.fonts.ready)
        if (values.click) await page.getByRole('button', { name: values.click }).first().click()
        if (values.hover) await page.getByText(values.hover).first().hover()
        await page.waitForTimeout(Number(values.wait))
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        if (wide > 0)
          console.warn(`${name} ${theme} ${mode}: page scrolls sideways by ${wide}px at ${values.width}px`)
        const file = `shots/${name || 'page'}-${theme}-${mode}-${values.width}.png`
        await page.screenshot({ path: join(root, file), fullPage: !values.click })
        console.log(file)
      } catch (e) {
        failed = true
        console.error(`${name} ${theme} ${mode}: no picture. ${(e as Error).message.split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
await close()
process.exit(failed ? 1 : 0)
