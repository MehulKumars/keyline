// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(import.meta.dirname, '../..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')
const skill = 'skills/keyline'
const index = /<!-- parts:start -->([\s\S]*)<!-- parts:end -->/
const names = (JSON.parse(read('catalog.json')).parts as { name: string }[]).map((p) => p.name)

describe('AGENTS.md', () => {
  const text = read('AGENTS.md')
  it('stays short enough to be read, and names every part', () => {
    expect(text.replace(index, '').split('\n').length).toBeLessThan(200)
    for (const n of names) expect(index.exec(text)?.[1]).toContain(`\`${n}\``)
    // About 5,000 tokens. It is loaded in every session.
    expect(text.length).toBeLessThan(20_000)
  })
  it('is what CLAUDE.md points to', () => expect(read('CLAUDE.md').trim()).toBe('@AGENTS.md'))
  it('names commands that exist', () => {
    const { scripts } = JSON.parse(read('package.json'))
    for (const [, name] of text.matchAll(/^\| `pnpm ([\w-]+)/gm))
      expect(scripts).toHaveProperty(name as string)
  })
})

describe('skill', () => {
  const text = read(`${skill}/SKILL.md`)
  const [, front = '', body = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? []
  it('has the front matter the format asks for', () => {
    expect(/^name: (.*)$/m.exec(front)?.[1]).toBe('keyline')
    const about = /^description: (.*)$/m.exec(front)?.[1] ?? ''
    expect(about.length).toBeGreaterThan(100)
    expect(about.length).toBeLessThanOrEqual(1024)
    // An unquoted ": " would break the YAML.
    expect(about).not.toMatch(/: | #|[<>]/)
    expect(body.split('\n').length).toBeLessThan(500)
  })
  it('points only at files that exist, and uses every reference', () => {
    for (const [, p] of body.matchAll(/`(references\/[\w-]+\.md)`/g))
      expect(existsSync(join(root, skill, p as string)), p).toBe(true)
    for (const [, p] of body.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]+)/g))
      expect(existsSync(join(root, p as string)), p).toBe(true)
    for (const f of readdirSync(join(root, skill, 'references'))) expect(body).toContain(`references/${f}`)
  })
  it('lists every part for agents without the MCP server', () => {
    for (const n of names) expect(read(`${skill}/references/parts.md`)).toContain(`- \`${n}\`:`)
  })
})

describe('plugin', () => {
  const plugin = JSON.parse(read('.claude-plugin/plugin.json'))
  const market = JSON.parse(read('.claude-plugin/marketplace.json'))
  it('installs as keyline@keyline and starts a server that is in the repository', () => {
    expect(plugin.name).toBe('keyline')
    expect(market.name).toBe('keyline')
    expect(market.plugins).toMatchObject([{ name: 'keyline', source: './' }])
    const [arg] = plugin.mcpServers.keyline.args as string[]
    expect(existsSync(join(root, arg?.split('}/')[1] ?? ''))).toBe(true)
  })
})
