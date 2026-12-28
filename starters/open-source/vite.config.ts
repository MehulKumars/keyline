import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { site } from './src/content.ts'

const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'words-in-head',
      transformIndexHtml: (html) =>
        html.replace('%NAME%', safe(site.name)).replace('%DESCRIPTION%', safe(site.description)),
    },
  ],
  resolve: { tsconfigPaths: true },
})
