import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/** GitHub Pages serves 404.html for deep links, so it gets a copy of the app. */
const spa404 = (): Plugin => {
  let out = ''
  return {
    name: 'spa-404',
    apply: 'build',
    configResolved: (c) => {
      out = `${c.root}/${c.build.outDir}`
    },
    closeBundle: () => copyFileSync(`${out}/index.html`, `${out}/404.html`),
  }
}

/** Every part and theme as r/<name>.json, so a project can use `shadcn add @keyline/button`. */
const registryFiles = (): Plugin => {
  let out = ''
  return {
    name: 'registry-files',
    apply: 'build',
    configResolved: (c) => {
      out = `${c.root}/${c.build.outDir}/r`
    },
    closeBundle: () => {
      const cli = at('../../node_modules/shadcn/dist/index.js')
      execFileSync(process.execPath, [cli, 'build', 'registry.json', '--output', out], {
        cwd: at('../..'),
        // Quiet when it works. When it fails, the error holds what the tool said.
        stdio: 'pipe',
      })
      // Every theme as a DESIGN.md with an address of its own: /design/lino.md
      cpSync(at('../../packages/tokens/dist/design'), out.replace(/r$/, 'design'), { recursive: true })
    },
  }
}

/** `virtual:parts`: the catalog cut down to what the index and search need. */
const partLines = (): Plugin => {
  const file = at('../../catalog.json')
  const id = '\0virtual:parts'
  return {
    name: 'part-lines',
    resolveId: (source) => (source === 'virtual:parts' ? id : undefined),
    load(source) {
      if (source !== id) return
      this.addWatchFile(file)
      const { parts } = JSON.parse(readFileSync(file, 'utf8')) as { parts: Record<string, unknown>[] }
      const lines = parts.map(({ name, title, kind, group, summary, keywords, looks }) => ({
        name,
        title,
        kind,
        group,
        summary,
        keywords,
        looks,
      }))
      return `export const parts = ${JSON.stringify(lines)}`
    },
  }
}

export default defineConfig({
  root: at('.'),
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), partLines(), spa404(), registryFiles()],
  resolve: {
    alias: { '@tokens': at('../../packages/tokens/src'), '@': at('../../registry') },
    dedupe: ['react', 'react-dom'],
  },
  server: { fs: { allow: [at('../..')] } },
})
