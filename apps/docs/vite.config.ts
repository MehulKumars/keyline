import { copyFileSync } from 'node:fs'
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

export default defineConfig({
  root: at('.'),
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), spa404()],
  resolve: {
    alias: { '@tokens': at('../../packages/tokens/src'), '@': at('../../registry') },
    dedupe: ['react', 'react-dom'],
  },
  server: { fs: { allow: [at('../..')] } },
})
