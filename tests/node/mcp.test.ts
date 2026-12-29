// @vitest-environment node
import { copyFileSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { findParts } from '../../packages/mcp/src/find.ts'
import { load } from '../../packages/mcp/src/load.ts'

const root = join(import.meta.dirname, '../..')
const data = load(root)
const client = new Client({ name: 'test', version: '1' })
const call = async (name: string, args: Record<string, unknown> = {}) => {
  const r = await client.callTool({ name, arguments: args })
  const [first] = r.content as { type: string; text: string }[]
  return { text: first?.text ?? '', failed: r.isError === true }
}

// The file is copied away from the repository, because that is how people will use it.
beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mcp-'))
  copyFileSync(join(root, 'packages/mcp/dist/server.mjs'), join(dir, 'server.mjs'))
  await client.connect(new StdioClientTransport({ command: 'node', args: ['server.mjs'], cwd: dir }))
})
afterAll(() => client.close())

describe('the bundled server, through a real client', () => {
  it('says what it is and lists its tools', async () => {
    expect(client.getServerVersion()?.name).toBe('keyline')
    expect(client.getInstructions()).toContain('find_parts')
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name)).toEqual([
      'find_parts',
      'get_part',
      'list_themes',
      'get_theme',
      'plan_page',
      'get_rules',
      'check_code',
      'look_at_page',
    ])
    // Tool descriptions sit in the agent's context all the time, so they stay short.
    for (const t of tools) expect(t.description?.length, t.name).toBeLessThan(330)
  })

  it('find_parts finds, filters and admits when there is nothing', async () => {
    expect((await call('find_parts', { query: 'dialog' })).text).toMatch(/^- dialog \(ui\)/)
    expect((await call('find_parts', { query: 'start an action' })).text).toContain('- button')
    expect((await call('find_parts', { query: 'dialog', kind: 'lib' })).text).toContain(
      'Nothing in Keyline fits',
    )
    expect((await call('find_parts', { query: 'seismograph waveform editor' })).text).toMatch(
      /^Nothing in Keyline/,
    )
    const one = await call('find_parts', { query: 'button', limit: 1 })
    expect(one.text.match(/^- /gm)).toHaveLength(1)
  })

  it('get_part gives usage first and the source when asked', async () => {
    const usage = await call('get_part', { name: 'Dialog' })
    expect(usage.text).toContain('npx shadcn@latest add MehulKumars/keyline/dialog')
    expect(usage.text).toContain('Not when:')
    expect(usage.text).toContain(readFileSync(join(root, 'registry/demos/dialog.tsx'), 'utf8').trim())
    expect(usage.text).not.toContain('components/ui/dialog.tsx\n')
    const code = await call('get_part', { name: 'dialog', show: 'code' })
    expect(code.text).toContain(readFileSync(join(root, 'registry/components/ui/dialog.tsx'), 'utf8').trim())
    const wrong = await call('get_part', { name: 'buton group' })
    expect(wrong.failed).toBe(true)
    expect(wrong.text).toContain('There is no part')
  })

  it('knows every part and theme', async () => {
    for (const p of data.parts) expect((await call('get_part', { name: p.name })).failed, p.name).toBe(false)
    for (const t of data.themes) {
      const css = await call('get_theme', { theme: t.id, format: 'css' })
      expect(css.text).toContain(t.css.trim())
      expect(t.fonts.length, t.id).toBeGreaterThan(0)
    }
  })

  it('list_themes and get_theme', async () => {
    const list = await call('list_themes', { product: 'website for a horror game with a trailer' })
    expect(list.text).toMatch(/^- nightshift/)
    const stray = await call('list_themes', { product: 'turns lecture videos into PDFs' })
    expect(stray.text).toMatch(/^- primer/)
    const dark = await call('get_theme', { theme: 'primer', mode: 'dark' })
    expect(dark.text).toMatch(/^background: #[0-9a-f]{6}$/m)
    expect((await call('get_theme', { theme: 'beige' })).text).toContain('primer')
  })

  it('plan_page asks before it offers', async () => {
    const plan = await call('plan_page', {
      page: 'a dashboard',
      audience: 'one person watching a server at night',
    })
    expect(plan.text).toMatch(/^# Dashboard\nFor: one person/)
    expect(plan.text.indexOf('Settle first')).toBeLessThan(plan.text.indexOf('Themes to consider'))
    expect((await call('plan_page', { page: 'login' })).text).toMatch(/^# Sign in/)
    expect((await call('plan_page', { page: 'zeppelin' })).text).toContain('There is no recipe')
  })

  it('get_rules gives all or one section', async () => {
    expect((await call('get_rules')).text).toContain('## Motion')
    const one = await call('get_rules', { section: 'colors' })
    expect(one.text).toMatch(/^## Colors/)
    expect(one.text).not.toContain('## Typography')
    expect((await call('get_rules', { section: 'sauce' })).failed).toBe(true)
  })

  it('check_code runs the checker', async () => {
    const bad = await call('check_code', { code: 'export const A = () => <p className="bg-red-500">Hi</p>' })
    expect(bad.text).toMatch(/^Does not pass/)
    expect(bad.text).toContain('palette-color')
    expect((await call('check_code', { code: '<p>Tide tables</p>', file: 'a.html' })).text).toMatch(/^Passes/)
  })

  it('answers with an error, not a crash, when the input is wrong', async () => {
    expect((await call('find_parts', { query: '' })).failed).toBe(true)
    expect((await call('list_themes')).failed).toBe(false)
  })
})

describe('search', () => {
  const part = (name: string, more: Partial<(typeof data.parts)[number]>) => ({
    ...(data.parts[0] as (typeof data.parts)[number]),
    name,
    title: name.replace('-', ' '),
    summary: '',
    useWhen: [],
    avoidWhen: [],
    keywords: [],
    ...more,
  })
  const parts = [
    part('dialog', {
      summary: 'A window over the page',
      avoidWhen: ['Confirm deleting: use Alert dialog'],
      keywords: ['confirm'],
    }),
    part('alert-dialog', { summary: 'Stops before something destructive', keywords: ['confirm', 'delete'] }),
    part('tabs', { keywords: ['sections'] }),
  ]
  it('follows "use X instead"', () => {
    expect(findParts(parts, 'confirm before deleting').matches[0]?.part.name).toBe('alert-dialog')
  })
  it('does not call one shared word a fit', () => {
    expect(findParts(parts, 'window cleaning price calculator form').fits).toBe(false)
  })
  it('finds every real part by its own name', () => {
    for (const p of data.parts) {
      const { matches, fits } = findParts(data.parts, p.title)
      expect(fits, p.name).toBe(true)
      expect(matches.slice(0, 3).map((m) => m.part.name)).toContain(p.name)
    }
  })
})
