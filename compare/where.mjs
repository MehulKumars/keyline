/** Where the time goes: node where.mjs kulfi,shadcn. Script, styles and layout, for showing and for changing 500 rows. */
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'

const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((q, r) => {
  try {
    const path = new URL(q.url, 'http://x').pathname
    const f = join('dist', path.endsWith('/') ? `${path}index.html` : path)
    const body = readFileSync(f)
    r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }).end(body)
  } catch {
    r.writeHead(404).end()
  }
}).listen(6101)
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const mid = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)]
const after = `new Promise((done) => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(performance.now()); c.port2.postMessage(0) }))`
for (const lib of process.argv[2].split(',')) {
  const rows = { mount: [], update: [] }
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    await page.goto(`http://localhost:6101/${lib}/many/?wait`)
    await page.waitForFunction(() => window.go)
    await page.waitForTimeout(150)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const take = async () =>
      Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
    const diff = (a, b, total) => ({
      total,
      script: (b.ScriptDuration - a.ScriptDuration) * 1000,
      style: (b.RecalcStyleDuration - a.RecalcStyleDuration) * 1000,
      layout: (b.LayoutDuration - a.LayoutDuration) * 1000,
    })
    let a = await take()
    let t = await page.evaluate(
      `(async () => { const t = performance.now(); window.go(); while (document.querySelectorAll('tr,[role=row]').length < 500) await new Promise((r) => setTimeout(r, 0)); return (await ${after}) - t })()`,
    )
    rows.mount.push(diff(a, await take(), t))
    await page.waitForTimeout(400)
    for (let k = 0; k < 2; k++) {
      a = await take()
      t = await page.evaluate(
        `(async () => { const t = performance.now(); window.turn(); return (await ${after}) - t })()`,
      )
      rows.update.push(diff(a, await take(), t))
      await page.waitForTimeout(400)
    }
    rows.nodes = await page.evaluate(() => document.querySelectorAll('*').length)
    await page.close()
  }
  const m = (l) =>
    ['total', 'script', 'style', 'layout']
      .map((k) => `${k} ${Math.round(mid(l.map((x) => x[k])))}`)
      .join('  ')
  console.log(
    `${lib.padEnd(18)} show:   ${m(rows.mount)}   nodes ${rows.nodes}\n${''.padEnd(18)} change: ${m(rows.update)}`,
  )
}
await browser.close()
server.close()
