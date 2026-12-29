import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Browser, BrowserContext, Page } from '@playwright/test'
import { type Measured, measure, type Raw } from './page.ts'
import { type Finding, gather } from './rules.ts'

export { type Finding, gather, report, rules } from './rules.ts'

export interface Options {
  /** Widths in pixels. 700 and less is a phone with a finger. */
  widths?: number[]
  /** Folder for the pictures. False takes none. */
  out?: string | false
  /** What people must be able to do here, as names of controls: "Add member", "Filter". */
  expect?: string[]
  /** Pressed one after the other before anything is measured, to look at a menu or a dialog. */
  press?: string[]
  /** `jpeg` is a tenth of the size, for sending pictures along. */
  format?: 'png' | 'jpeg'
  /** Milliseconds to wait after the page has loaded. */
  wait?: number
}

export interface Look {
  address: string
  passed: boolean
  findings: Finding[]
  /** What stands out on the first screen of the widest picture. */
  first: string[]
  pictures: string[]
  /** Things worth knowing that are no fault. */
  notes: string[]
}

/** Playwright from the project, or from anywhere Node finds it. */
export async function findPlaywright(cwd = process.cwd()) {
  const from = createRequire(join(cwd, 'package.json'))
  for (const name of ['@playwright/test', 'playwright', 'playwright-core'])
    try {
      const mod = await import(pathToFileURL(from.resolve(name)).href)
      return (mod.chromium ?? mod.default?.chromium) as typeof import('@playwright/test').chromium
    } catch {}
  return null
}

/** The browser Playwright brought along, or the Chrome that is on the computer. */
export async function openBrowser(chromium: typeof import('@playwright/test').chromium): Promise<Browser> {
  const own = process.env.CHROME_PATH
  if (own) return chromium.launch({ executablePath: own })
  try {
    return await chromium.launch()
  } catch (first) {
    for (const channel of ['chrome', 'msedge'])
      try {
        return await chromium.launch({ channel })
      } catch {}
    throw first
  }
}

const nameOf = (width: number) => (width <= 700 ? 'phone' : width <= 1100 ? 'tablet' : 'desktop')
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** Goes down the page once, so that everything that waits for the screen has been there, and comes back. */
async function settle(page: Page, wait: number) {
  await page.evaluate(async () => {
    await document.fonts.ready
    const step = innerHeight * 0.8
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 40_000); y += step) {
      scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 50))
    }
    scrollTo(0, 0)
    // Entrances end by themselves. What runs for ever is not waited for.
    const ends = document
      .getAnimations()
      .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
      .map((a) => a.finished.catch(() => {}))
    await Promise.race([Promise.all(ends), new Promise((r) => setTimeout(r, 2500))])
  })
  await page.waitForTimeout(wait)
}

/** Presses Tab and watches whether anything shows where the keyboard is. */
async function focus(page: Page): Promise<Raw[]> {
  const out: Raw[] = []
  await page.evaluate(() => {
    scrollTo(0, 0)
    ;(document.activeElement as HTMLElement | null)?.blur()
  })
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab')
    await page.waitForTimeout(30)
    const lost = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body || el.hasAttribute('data-look-seen')) return el ? 'end' : null
      // What is in a frame shows its own focus.
      if (el.tagName === 'IFRAME') return ''
      el.setAttribute('data-look-seen', '')
      /** A ring may stand on the control or on the box around it. */
      const look = (): string => {
        const out: string[] = []
        for (let up: Element | null = el, n = 0; up && n < 4; up = up.parentElement, n++)
          for (const part of [undefined, '::before', '::after'] as const) {
            const s = getComputedStyle(up, part)
            out.push(
              [
                s.outlineStyle === 'none' ? '' : s.outlineWidth + s.outlineColor,
                s.boxShadow,
                s.borderColor,
                s.backgroundColor,
                s.color,
                s.textDecorationLine,
                s.opacity,
              ].join(),
            )
          }
        for (const kid of [...el.querySelectorAll('*')].slice(0, 160)) {
          const s = getComputedStyle(kid)
          out.push(
            [s.boxShadow, s.outlineStyle, s.backgroundColor, s.borderColor, s.opacity, s.translate].join(),
          )
        }
        return out.join('|')
      }
      const quick = document.createElement('style')
      quick.textContent = '*,*::before,*::after{transition:none!important}'
      document.head.append(quick)
      const on = look()
      el.blur()
      const off = look()
      el.focus({ preventScroll: true })
      quick.remove()
      const own = getComputedStyle(el)
      const ringed =
        (own.outlineStyle !== 'none' && Number.parseFloat(own.outlineWidth) >= 1.5) ||
        / 0px 0px 0px [2-9]/.test(own.boxShadow)
      // Places in a grid keep their mark, so that people find them again.
      if (on !== off || ringed) return ''
      const r = el.getBoundingClientRect()
      const name = (
        el.getAttribute('aria-label') ??
        el.textContent ??
        el.getAttribute('placeholder') ??
        ''
      ).trim()
      return JSON.stringify({
        name: name.replace(/\s+/g, ' ').slice(0, 48) || el.tagName.toLowerCase(),
        box: [
          Math.round(r.left + scrollX),
          Math.round(r.top + scrollY),
          Math.round(r.width),
          Math.round(r.height),
        ],
      })
    })
    if (lost === 'end') break
    if (!lost) continue
    const { name, box } = JSON.parse(lost)
    out.push({
      rule: 'no-focus',
      what: `“${name}”`,
      detail: 'looks the same with and without the focus',
      box,
    })
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-look-seen]')) el.removeAttribute('data-look-seen')
    ;(document.activeElement as HTMLElement | null)?.blur()
    scrollTo(0, 0)
  })
  return out
}

/** A long picture is only seen in miniature, so a page is cut into pieces that can be read. */
const PIECE = { phone: 1688, tablet: 1500, desktop: 1300 }
const MOST = { phone: 5, tablet: 4, desktop: 6 }

/** Takes the page in pieces. The narrow ones of a phone stand side by side on one sheet. */
async function shoot(
  page: Page,
  sheet: Page,
  width: number,
  base: string,
  format: 'png' | 'jpeg',
): Promise<string[]> {
  const kind = format === 'jpeg' ? ({ type: 'jpeg', quality: 72 } as const) : ({ type: 'png' } as const)
  const end = format === 'jpeg' ? 'jpg' : 'png'
  const size = nameOf(width)
  const tall = await page.evaluate(() => document.documentElement.scrollHeight)
  const pieces: Buffer[] = []
  for (let y = 0, n = 0; y < tall && n < MOST[size]; y += PIECE[size], n++)
    pieces.push(
      await page.screenshot({
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(PIECE[size], tall - y) },
        animations: 'disabled',
        ...(size === 'phone' ? {} : kind),
      }),
    )
  if (size !== 'phone' || pieces.length === 1)
    return pieces.map((data, i) => {
      const path = `${base}${pieces.length > 1 ? `-${i + 1}` : ''}.${size === 'phone' ? 'png' : end}`
      writeFileSync(path, data)
      return path
    })
  await sheet.setViewportSize({ width: pieces.length * (width + 16) + 16, height: 400 })
  await sheet.setContent(
    `<body style="margin:0;padding:16px;display:flex;gap:16px;align-items:start;background:#8a8a8a">${pieces
      .map((d) => `<img width="${width}" src="data:image/png;base64,${d.toString('base64')}">`)
      .join('')}`,
  )
  const path = `${base}.${end}`
  await sheet.screenshot({ path, fullPage: true, ...kind })
  return [path]
}

/** Draws the findings on the page, each with the word of its rule. */
const mark = (page: Page, found: Raw[]) =>
  page.evaluate((list) => {
    const layer = document.createElement('div')
    layer.setAttribute('data-look-skip', '')
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2147483647'
    for (const { rule, box } of list) {
      if (!box) continue
      const [x, y, w, h] = box
      const it = document.createElement('div')
      it.style.cssText = `position:absolute;left:${x - 2}px;top:${y - 2}px;width:${w + 4}px;height:${h + 4}px;outline:2px solid #e5007d;outline-offset:0`
      const name = document.createElement('span')
      name.textContent = rule
      name.style.cssText =
        'position:absolute;left:-2px;bottom:100%;background:#e5007d;color:#fff;font:600 11px/16px system-ui,sans-serif;padding:0 5px;white-space:nowrap'
      it.append(name)
      layer.append(it)
    }
    document.documentElement.append(layer)
  }, found)
const unmark = (page: Page) =>
  page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-look-skip]')) el.remove()
  })

async function press(page: Page, name: string) {
  const exact = new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i')
  for (const target of [
    page.getByRole('button', { name: exact }),
    page.getByRole('link', { name: exact }),
    page.getByRole('tab', { name: exact }),
    page.getByRole('button', { name }),
    page.getByText(name, { exact: true }),
  ])
    if (
      await target
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await target.first().click({ timeout: 4000 })
      await page.waitForTimeout(600)
      return true
    }
  return false
}

/** Opens one address at every width, in light and dark, and measures what can be measured. */
export async function look(browser: Browser, address: string, options: Options = {}): Promise<Look> {
  const {
    widths = [390, 820, 1440],
    out = '.keyline/look',
    expect = [],
    wait = 300,
    format = 'png',
  } = options
  const { protocol, pathname, search, hash } = new URL(address)
  const spot = protocol === 'file:' ? (pathname.split('/').at(-1) as string) : pathname + search + hash
  const name = spot.replace(/\W+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'home'
  if (out) {
    mkdirSync(out, { recursive: true })
    writeFileSync(join(out, '.gitignore'), '*\n')
  }
  const measured: { at: string; found: Raw[] }[] = []
  const pictures: string[] = []
  const notes: string[] = []
  let first: string[] = []
  const known: Measured['controls'] = []
  let text = ''
  const sheet = await browser.newPage()

  for (const width of [...widths].sort((a, b) => a - b)) {
    const touch = width <= 700
    const size = nameOf(width)
    const at = `${width}`
    const context: BrowserContext = await browser.newContext({
      viewport: { width, height: touch ? 844 : 900 },
      hasTouch: touch,
      isMobile: touch,
      colorScheme: 'light',
    })
    const page = await context.newPage()
    const found: Raw[] = []
    const heard = new Set<string>()
    const hear = (rule: string, what: string, detail: string) => {
      if (heard.has(what + detail) || heard.size > 12) return
      heard.add(what + detail)
      found.push({ rule, what, detail })
    }
    page.on('pageerror', (e) => hear('script-error', 'an error', e.message.split('\n')[0] as string))
    page.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource/.test(m.text()))
        hear('script-error', 'the console', m.text().split('\n')[0]?.slice(0, 200) as string)
    })
    page.on('response', (r) => {
      if (r.status() >= 400 && !/favicon/.test(r.url())) hear('not-found', r.url(), `answers ${r.status()}`)
    })
    // A page that talks to its server all the time never gets quiet.
    await page.goto(address, { waitUntil: 'load', timeout: 60_000 })
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
    await settle(page, wait)
    for (const target of options.press ?? [])
      if (!(await press(page, target)))
        hear('missing-control', `“${target}”`, 'there is nothing with this name to press')

    const light = await page.evaluate(measure, { touch, width })
    found.push(...light.found)
    known.push(...light.controls)
    text += `\n${light.text}`
    first = light.first

    const base = join(out || '.', `${name}-${size}`)
    if (out) pictures.push(...(await shoot(page, sheet, width, `${base}-light`, format)))
    // After the pictures, because going round with Tab moves everything that scrolls.
    if (width === Math.max(...widths) && !options.press?.length) found.push(...(await focus(page)))
    if (found.length) measured.push({ at, found })
    if (out) {
      const marks = found.filter((f) => f.box)
      // The tablet lies between the two, and most of what is wrong there is wrong on one of them.
      if (marks.length && size !== 'tablet') {
        await mark(page, marks)
        pictures.push(...(await shoot(page, sheet, width, `${base}-marked`, format)))
        await unmark(page)
      }
    }

    // Dark: the class most projects use, and the setting of the system.
    if (size === 'tablet') {
      await context.close()
      continue
    }
    const ground = () =>
      page.evaluate(() => {
        for (const el of [document.body, document.documentElement]) {
          const c = getComputedStyle(el).backgroundColor
          if (!/, 0\)|\/ 0\)|transparent/.test(c)) return c
        }
        return ''
      })
    const before = await ground()
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.evaluate(() => {
      const root = document.documentElement
      root.classList.add('dark')
      root.classList.remove('light')
      if (root.dataset.theme === 'light') root.dataset.theme = 'dark'
    })
    await page.waitForTimeout(350)
    if (before === (await ground())) {
      if (!notes.length) notes.push('The page looks the same in dark mode, so only light was looked at.')
    } else {
      const dark = await page.evaluate(measure, { touch, width, only: 'colour' as const })
      if (dark.found.length) measured.push({ at: `${at} dark`, found: dark.found })
      if (out) pictures.push(...(await shoot(page, sheet, width, `${base}-dark`, format)))
    }
    await context.close()
  }
  await sheet.close()

  // What people came for, against what can be used. A name in the text is not a control.
  const missing: Raw[] = []
  for (const want of expect) {
    const words = plain(want).split(' ')
    const has = (t: string) => {
      const said = ` ${plain(t)} `
      return words.every((w) => said.includes(` ${w}`))
    }
    if (known.some((c) => has(c.name))) continue
    missing.push({
      rule: 'missing-control',
      what: `“${want}”`,
      detail: text.split('\n').some(has)
        ? 'the words are on the page, but there is nothing to press or fill in'
        : 'nothing on the page has this name',
    })
  }
  if (missing.length) measured.unshift({ at: 'all widths', found: missing })

  const findings = gather(measured)
  return { address, passed: !findings.some((f) => f.level === 'error'), findings, first, pictures, notes }
}
