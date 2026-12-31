import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { themeCss } from '../../packages/tokens/src/index.ts'
import { siteSpec, spec } from './theme.ts'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** `virtual:theme.css` and `virtual:theme-site.css`, worked out from theme.ts by the Kulfi UI engine. */
const theme = (): Plugin => {
  const sheets: Record<string, string> = {
    'virtual:theme.css': themeCss(spec),
    'virtual:theme-site.css': themeCss(siteSpec),
  }
  return {
    name: 'baton-theme',
    resolveId: (id) => (id in sheets ? `\0${id}` : undefined),
    load: (id) => (id.startsWith('\0') ? sheets[id.slice(1)] : undefined),
  }
}

/** Pages are folders with an index.html, so every address works on plain file hosting. */
const pages = {
  site: 'index.html',
  app: 'app/index.html',
  prices: 'prices/index.html',
  news: 'news/index.html',
}

export default defineConfig({
  root: at('.'),
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), theme()],
  resolve: {
    alias: { '@': at('../../registry') },
    dedupe: ['react', 'react-dom'],
  },
  server: { fs: { allow: [at('../..')] } },
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, at(file)])),
    },
  },
})
