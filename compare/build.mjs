/** Builds three pages for each library: one button, the order desk, and five hundred rows. */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

export const libs = ['kulfi', 'shadcn', 'radix', 'mantine', 'chakra', 'heroui', 'mui', 'antd']
const only = process.argv[2]?.split(',') ?? libs
const entry = {
  first: (lib) => `import { First } from '/apps/${lib}/first.tsx'; const Page = () => <First />`,
  screen: (lib) =>
    `import { Screen, Wrap } from '/apps/${lib}/index.tsx'; const Page = () => <Wrap><Screen /></Wrap>`,
  many: (
    lib,
  ) => `import { useState } from 'react'; import { flushSync } from 'react-dom'; import { Many } from '/apps/${lib}/many.tsx'; import { Wrap } from '/apps/${lib}/index.tsx'
    function Page() { const [turn, setTurn] = useState(0); window.turn = () => flushSync(() => setTurn((t) => t + 1)); return <Wrap><Many turn={turn} /></Wrap> }`,
}
const start = `;import { createRoot } from 'react-dom/client'; const root = createRoot(document.getElementById('root')); window.go = () => root.render(<Page />); if (!location.search.includes('wait')) window.go()`
const sizes = {}
for (const lib of only) {
  sizes[lib] = {}
  for (const page of Object.keys(entry)) {
    const outDir = resolve('dist', lib, page)
    writeFileSync(
      'index.html',
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Orders</title></head><body><div id="root"></div><script type="module" src="/entry.jsx"></script></body></html>`,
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
          load: (id) => (id.endsWith('/entry.jsx') ? entry[page](lib) + start : null),
        },
        react(),
        tailwind(),
      ],
      build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 9999 },
    })
    const files = readdirSync(join(outDir, 'assets'))
    const sum = (end) =>
      files
        .filter((f) => f.endsWith(end))
        .reduce((n, f) => n + gzipSync(readFileSync(join(outDir, 'assets', f)), { level: 9 }).length, 0)
    sizes[lib][page] = { js: +(sum('.js') / 1024).toFixed(1), css: +(sum('.css') / 1024).toFixed(1) }
  }
  console.log(lib, JSON.stringify(sizes[lib]))
}
rmSync('index.html')
let old = {}
try {
  old = JSON.parse(readFileSync('results/sizes.json', 'utf8'))
} catch {}
import('node:fs').then((fs) => {
  fs.mkdirSync('results', { recursive: true })
  fs.writeFileSync('results/sizes.json', JSON.stringify({ ...old, ...sizes }, null, 2))
})
