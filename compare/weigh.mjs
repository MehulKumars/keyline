/** What a page of one library is made of: node weigh.mjs kulfi First */

import { rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

const [lib, what] = process.argv.slice(2)
writeFileSync('w.html', '<script type="module" src="/w.jsx"></script>')
const out = await build({
  configFile: false,
  logLevel: 'error',
  resolve: { alias: { '@': resolve('.used/kulfi') } },
  plugins: [
    {
      name: 'e',
      resolveId: (id) => (id === '/w.jsx' ? resolve('w.jsx') : null),
      load: (id) =>
        id.endsWith('/w.jsx')
          ? `${what === 'All' ? `import { Many } from '/apps/${lib}/many.tsx'; import { Wrap } from '/apps/${lib}/index.tsx'; const All = () => <Wrap><Many turn={0} /></Wrap>` : `import { ${what} } from '/apps/${lib}/${what === 'First' ? 'first' : what === 'Many' ? 'many' : 'index'}.tsx'`}; import { createRoot } from 'react-dom/client'; createRoot(document.body).render(<${what} turn={0} />)`
          : null,
    },
    react(),
    tailwind(),
  ],
  build: { write: false, rollupOptions: { input: 'w.html' }, minify: true },
})
rmSync('w.html')
const by = new Map()
for (const c of out.output)
  if (c.type === 'chunk')
    for (const [id, m] of Object.entries(c.modules)) {
      if (!m.code) continue
      const name =
        process.env.FILES && /base-ui|floating/.test(id)
          ? id.split('node_modules/').pop()
          : id.includes('node_modules')
            ? id
                .split('node_modules/')
                .pop()
                .split('/')
                .slice(0, id.split('node_modules/').pop().startsWith('@') ? 2 : 1)
                .join('/')
            : id.replace(process.cwd(), '')
      by.set(name, (by.get(name) ?? '') + m.code)
    }
const rows = [...by].map(([n, c]) => [n, gzipSync(c).length / 1024]).sort((a, b) => b[1] - a[1])
const total =
  gzipSync(
    out.output
      .filter((c) => c.type === 'chunk')
      .map((c) => c.code)
      .join(''),
  ).length / 1024
console.log(total.toFixed(1).padStart(7), 'together')
for (const [n, k] of rows.slice(0, +(process.env.TOP ?? 22))) console.log(k.toFixed(1).padStart(7), n)
