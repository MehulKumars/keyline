import { execFileSync } from 'node:child_process'
import { cpSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { writePages } from './pages.ts'

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/** Every part and theme as r/<name>.json, so a project can use `shadcn add @keyline/button`. */
const registryFiles = (): Plugin => {
  let out = ''
  return {
    name: 'registry-files',
    apply: 'build',
    applyToEnvironment: (environment) => environment.name === 'client',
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

const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  root: at('.'),
  base,
  plugins: [react(), tailwindcss(), partLines(), registryFiles()],
  // Two builds: the site for the browser, and the same site for Node, which writes every page down as HTML.
  environments: {
    client: { build: { manifest: true } },
    ssr: { build: { ssr: at('src/server.tsx'), outDir: 'dist-server', emptyOutDir: true } },
  },
  builder: {
    async buildApp(builder) {
      const { client, ssr } = builder.environments
      if (!client || !ssr) throw new Error('Both builds are needed')
      await builder.build(client)
      await builder.build(ssr)
      const count = await writePages({ out: at('dist'), server: at('dist-server/server.js'), base })
      rmSync(at('dist-server'), { recursive: true })
      rmSync(at('dist/.vite'), { recursive: true })
      console.log(`${count} pages written`)
    },
  },
  resolve: {
    alias: { '@tokens': at('../../packages/tokens/src'), '@': at('../../registry') },
    dedupe: ['react', 'react-dom'],
  },
  server: { fs: { allow: [at('../..')] } },
})
