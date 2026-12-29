import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { themeCss } from '../../packages/tokens/src/index.ts'
import { spec } from './theme.ts'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** `virtual:theme.css`: the theme, worked out from theme.ts by the Keyline engine. */
const theme = (): Plugin => ({
  name: 'baton-theme',
  resolveId: (id) => (id === 'virtual:theme.css' ? '\0virtual:theme.css' : undefined),
  load: (id) => (id === '\0virtual:theme.css' ? themeCss(spec) : undefined),
})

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
    rollupOptions: { input: { site: at('./index.html'), app: at('./app/index.html') } },
  },
})
