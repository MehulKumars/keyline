/**
 * Takes the pictures the docs show for every part that can be seen.
 * Run `pnpm pictures` after adding or changing one, or `pnpm pictures <name>` for a few.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Page } from '@playwright/test'
import { createServer } from 'vite'
import type { Part } from './build-registry.ts'

const root = join(import.meta.dirname, '..')
const out = join(root, 'apps/docs/public/pictures')
mkdirSync(out, { recursive: true })
const { parts } = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8')) as { parts: Part[] }
const only = process.argv.slice(2)
const list = parts.filter((p) => !['hook', 'lib'].includes(p.kind) && (!only.length || only.includes(p.name)))

/** Parts that are nothing but a button until somebody uses them. */
const USED: Record<string, 'press' | 'point' | 'right press'> = {
  'alert-dialog': 'press',
  collapsible: 'press',
  confetti: 'press',
  combobox: 'press',
  command: 'press',
  'context-menu': 'right press',
  'date-picker': 'press',
  dialog: 'press',
  dock: 'point',
  drawer: 'press',
  'dropdown-menu': 'press',
  'fold-out': 'press',
  menubar: 'press',
  'navigation-menu': 'press',
  popover: 'press',
  'preview-card': 'point',
  sheet: 'press',
  stamp: 'press',
  toast: 'press',
  tooltip: 'point',
}

const server = await createServer({
  configFile: join(root, 'apps/docs/vite.config.ts'),
  server: { port: 5178 },
  logLevel: 'error',
})
await server.listen()
const address = server.httpServer?.address()
const port = address && typeof address === 'object' ? address.port : 5178
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' })
// Everything is taken at twice the size and made smaller at the end, so small print stays sharp.
const open = (width: number, height: number) =>
  browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 })
const page = await open(1280, 800)
const small = await open(640, 400)
const press = await browser.newPage()

/** Where the words and controls of a demo are, with `surfaces` also everything that has a colour or a line. */
const measure = (tab: Page, surfaces: boolean, everything = false) =>
  tab.evaluate(
    ([surfaces, everything]) => {
      const demo = (everything ? document.body : document.querySelector('[data-demo]')) as HTMLElement
      let [left, top, right, bottom] = [innerWidth, innerHeight * 4, 0, 0]
      const add = (el: Element | null, r = el?.getBoundingClientRect()) => {
        if (!r || !el?.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return
        let [l, t, w, b] = [r.left, r.top, r.right, r.bottom]
        // Only what can be seen counts: a box that cuts off its content also cuts this rectangle. That
        // takes care of words for screen readers and of bars that slide inside their track.
        for (let up: Element | null = el; up && up !== document.body; up = up.parentElement) {
          if (getComputedStyle(up).overflowX === 'visible') continue
          const box = up.getBoundingClientRect()
          ;[l, t, w, b] = [
            Math.max(l, box.left),
            Math.max(t, box.top),
            Math.min(w, box.right),
            Math.min(b, box.bottom),
          ]
        }
        if (w - l < 2 || b - t < 2 || b < 0) return
        left = Math.min(left, l)
        top = Math.min(top, t)
        right = Math.max(right, w)
        bottom = Math.max(bottom, b)
      }
      const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (words.nextNode()) {
        if (!words.currentNode.textContent?.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(words.currentNode)
        add(words.currentNode.parentElement, range.getBoundingClientRect())
      }
      for (const el of demo.querySelectorAll('button, input, textarea, svg, img, canvas')) add(el)
      for (const el of surfaces ? demo.querySelectorAll('*') : []) {
        const look = getComputedStyle(el)
        const filled = !/^rgba\(0, 0, 0, 0\)$|transparent/.test(look.backgroundColor)
        if (filled || look.boxShadow !== 'none' || Number.parseFloat(look.borderTopWidth) > 0) add(el)
      }
      return { left, top, right, bottom, height: demo.getBoundingClientRect().height }
    },
    [surfaces, everything] as const,
  )

/** The 8 by 5 rectangle with the part in the middle and even space around it. */
function around(part: { left: number; top: number; right: number; bottom: number }, most: number) {
  const space = 44
  const [wide, high] = [part.right - part.left, part.bottom - part.top]
  const width = Math.min(most, Math.max(560, wide + space * 2, ((high + space * 2) * 8) / 5))
  const height = (width * 5) / 8
  return {
    x: Math.max(0, Math.min(most - width, (part.left + part.right - width) / 2)),
    // A part taller than the picture shows its top.
    y: Math.max(0, high > height ? part.top - space : (part.top + part.bottom - height) / 2),
    width,
    height,
  }
}

/**
 * Sections with room of their own run from edge to edge, as they do on a site. Parts without it
 * would sit in the corner, so they get even space on all sides and the picture moves in on them.
 */
async function frame(tab: Page, loose: boolean, use?: (typeof USED)[string]) {
  const { left, right, height } = await measure(tab, false)
  const bare = loose || left < 20 || right > 1264
  if (!bare && height >= 560) return undefined
  if (!bare) {
    // A short section: a narrower window makes it larger, and it stands in the middle.
    await tab.setViewportSize({ width: 1040, height: 650 })
    await tab.addStyleTag({ content: 'body{display:grid;align-content:safe center;min-height:100vh}' })
    await tab.waitForTimeout(200)
    const part = await measure(tab, true)
    if (part.right - part.left > 800) {
      if (part.left < 40) await tab.addStyleTag({ content: '[data-demo] { padding-inline: 3rem }' })
      return undefined
    }
    // Something small on the left of an empty row, such as two buttons. It goes to the middle first.
    const move = (1040 - part.left - part.right) / 2
    await tab.addStyleTag({ content: `body{translate:${move}px}html{overflow-x:clip}` })
    return around({ ...part, left: part.left + move, right: part.right + move }, 1040)
  }
  if (height >= 760) {
    // Too tall to stand in the middle: it keeps its width and gets the side space a page would give it.
    await tab.addStyleTag({ content: '[data-demo] { padding: 3rem 3.5rem 0 }' })
    return undefined
  }
  // At most as wide as a column of an app. Narrower parts say so themselves with a max width.
  await tab.addStyleTag({
    content: `
      body { display: grid; align-content: safe center; min-height: 100vh }
      [data-demo] { width: 100%; max-width: 60rem; margin-inline: auto }
      [data-demo] > * { margin-inline: auto }`,
  })
  await tab.waitForTimeout(200)
  if (use) {
    const button = tab.locator('[data-demo] :is(button, a, [tabindex="0"])')
    const first = (await button.count()) ? button.first() : tab.locator('[data-demo] input').first()
    // Overlays need room below, above and beside the thing that opens them.
    if (use === 'point') await first.hover({ timeout: 4000 })
    else await first.click({ button: use === 'press' ? 'left' : 'right', timeout: 4000 })
    await tab.waitForTimeout(700)
    // A dialog darkens the whole window. Only the dialog is worth a picture.
    const dialog = await tab.evaluate(() => {
      const box = [...document.querySelectorAll('[role=dialog], [role=alertdialog]')].at(-1)
      const r = box?.getBoundingClientRect()
      return r && { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
    })
    const part = around(dialog ?? (await measure(tab, true, true)), 1280)
    // Some of them hang on the lower edge of the window, and below that there is nothing to take a picture of.
    return { ...part, y: Math.max(0, Math.min(part.y, 800 - part.height)) }
  }
  return around(await measure(tab, true), 1280)
}

let bytes = 0
for (const part of list) {
  const demo = part.demos[0] as string
  const [theme = 'primer', mode = 'light'] = (part.looks?.[demo] ?? part.looks?.['*'] ?? 'primer').split(' ')
  const tab = part.kind === 'illustration' ? small : page
  const wide = part.kind === 'page' || part.kind === 'block'
  const query = new URLSearchParams({ theme, mode, demo, ...(wide && { full: '' }) })
  if (tab === page) await page.setViewportSize({ width: 1280, height: 800 })
  await tab.goto(`http://localhost:${port}/bench/${part.name}?${query}`, { timeout: 90_000 })
  await tab.locator('[data-demo] > *').first().waitFor({ state: 'attached', timeout: 90_000 })
  await tab.evaluate(() => document.fonts.ready)
  await tab.waitForTimeout(part.name === 'draw-in' ? 3200 : 900)
  const clip =
    part.kind === 'page' || part.kind === 'illustration'
      ? undefined
      : await frame(tab, part.kind !== 'block', USED[part.name])
  await tab.waitForTimeout(clip ? 100 : 300)
  const png = (await tab.screenshot({ clip })).toString('base64')
  const webp = await press.evaluate(async (data) => {
    const img = new Image()
    img.src = `data:image/png;base64,${data}`
    await img.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: 960, height: 600 })
    const pen = canvas.getContext('2d') as CanvasRenderingContext2D
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(img, 0, 0, 960, 600)
    return canvas.toDataURL('image/webp', 0.8).split(',')[1] as string
  }, png)
  const file = join(out, `${part.name}.webp`)
  writeFileSync(file, Buffer.from(webp, 'base64'))
  bytes += statSync(file).size
  console.log(part.name)
}
await browser.close()
await server.close()
console.log(`pictures: ${list.length}, ${Math.round(bytes / 1024)} kB`)
process.exit(0)
