/** Which functions cost the most: node profile.mjs kulfi update */
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

const [lib, what = 'update'] = process.argv.slice(2)
const entry = `import { useState } from 'react'; import { flushSync } from 'react-dom'; import { Many } from '/apps/${lib}/many.tsx'; import { Wrap } from '/apps/${lib}/index.tsx'
function Page() { const [turn, setTurn] = useState(0); window.turn = () => flushSync(() => setTurn((t) => t + 1)); return <Wrap><Many turn={turn} /></Wrap> }
;import { createRoot } from 'react-dom/client'; const root = createRoot(document.getElementById('root')); window.go = () => root.render(<Page />)`
writeFileSync(
  'index.html',
  `<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/entry.jsx"></script></body></html>`,
)
await build({
  configFile: false,
  logLevel: 'error',
  base: './',
  resolve: { alias: { '@': resolve('.used/kulfi') } },
  plugins: [
    {
      name: 'entry',
      resolveId: (id) => (id === '/entry.jsx' ? resolve('entry.jsx') : null),
      load: (id) => (id.endsWith('/entry.jsx') ? entry : null),
    },
    react(),
    tailwind(),
  ],
  build: { outDir: 'dist/profile', emptyOutDir: true, minify: false, chunkSizeWarningLimit: 9999 },
})
rmSync('index.html')
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((q, r) => {
  try {
    const p = new URL(q.url, 'http://x').pathname
    const f = join('dist/profile', p === '/' ? 'index.html' : p)
    const b = readFileSync(f)
    r.writeHead(200, { 'content-type': T[extname(f)] }).end(b)
  } catch {
    r.writeHead(404).end()
  }
}).listen(6102)
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const page = await browser.newPage()
const cdp = await page.context().newCDPSession(page)
await page.goto('http://localhost:6102/')
await page.waitForFunction(() => window.go)
await cdp.send('Profiler.enable')
await cdp.send('Profiler.setSamplingInterval', { interval: 200 })
if (what === 'update') {
  await page.evaluate(() => window.go())
  await page.waitForTimeout(800)
}
await cdp.send('Profiler.start')
if (what === 'update')
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => {
      window.turn()
    })
    await page.waitForTimeout(400)
  }
else {
  await page.evaluate(() => window.go())
  await page.waitForTimeout(600)
}
const { profile } = await cdp.send('Profiler.stop')
const self = {},
  by = new Map(profile.nodes.map((n) => [n.id, n]))
profile.samples.forEach((id, i) => {
  const n = by.get(id)
  const k = `${n.callFrame.functionName || '(nameless)'}:${n.callFrame.lineNumber}`
  self[k] = (self[k] ?? 0) + profile.timeDeltas[i] / 1000
})
const runs = what === 'update' ? 6 : 1
for (const [k, v] of Object.entries(self)
  .filter(([k]) => !/^\((idle|program)/.test(k))
  .sort((a, b) => b[1] - a[1])
  .slice(0, 28))
  console.log((v / runs).toFixed(1).padStart(7), k)
await browser.close()
server.close()
