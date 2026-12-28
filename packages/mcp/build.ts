/**
 * Bundles the MCP server, the catalog and every part into one file that runs anywhere Node does.
 * Runs with `pnpm generate`. The data has one entry per line, so changes to different parts merge cleanly.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { build } from 'esbuild'
import { load } from './src/load.ts'

const root = join(import.meta.dirname, '../..')
const { outputFiles } = await build({
  absWorkingDir: root,
  entryPoints: ['packages/mcp/src/server.ts'],
  bundle: true,
  write: false,
  minify: true,
  platform: 'node',
  format: 'iife',
  globalName: 'Keyline',
  target: 'node20',
  charset: 'utf8',
  legalComments: 'none',
})

const data = Object.entries(load(root)).map(([key, value]) => {
  const name = JSON.stringify(key)
  if (typeof value === 'string') return `${name}: ${JSON.stringify(value)}`
  if (Array.isArray(value)) return `${name}: [\n${value.map((v) => JSON.stringify(v)).join(',\n')}\n]`
  return `${name}: {\n${Object.entries(value)
    .map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
    .join(',\n')}\n}`
})

const file = `#!/usr/bin/env node
// Keyline MCP server. Built from packages/mcp by \`pnpm generate\`. MIT, Mehul Kumar.
// Contains @modelcontextprotocol/sdk (MIT, Anthropic) and zod (MIT, Colin McDonnell).
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
${outputFiles[0]?.text.trim()}
await Keyline.start({
${data.join(',\n')}
})
`
const out = join(import.meta.dirname, 'dist/server.mjs')
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, file)
console.log(`mcp: packages/mcp/dist/server.mjs, ${Math.round(file.length / 1024)} kB`)
