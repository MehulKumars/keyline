// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { rules } from '../../packages/check/src/index.ts'
import { load } from '../../packages/mcp/src/load.ts'
import { createServer } from '../../packages/mcp/src/server.ts'

const docs = join(import.meta.dirname, '../../docs')
const data = load(join(docs, '..'))
const files = readdirSync(join(docs, 'recipes')).map((f) => join('recipes', f))
const read = (file: string) => readFileSync(join(docs, file), 'utf8')

const client = new Client({ name: 'test', version: '1' })
const ask = async (name: string, args: Record<string, unknown>) => {
  const { content } = await client.callTool({ name, arguments: args })
  return (content as { text: string }[])[0]?.text ?? ''
}
const plan = async (page: string) => {
  const text = await ask('plan_page', { page })
  return {
    text,
    title: /^# (.*)/.exec(text)?.[1] ?? 'none',
    also: /^## It is also: (.*)/m.exec(text)?.[1] ?? '',
    themes: [...(text.split('Themes to consider:')[1] ?? '').matchAll(/^- (\w+):/gm)].map((m) => m[1]),
  }
}

beforeAll(async () => {
  const [here, there] = InMemoryTransport.createLinkedPair()
  await createServer(data).connect(there)
  await client.connect(here)
})
afterAll(() => client.close())

describe('docs/recipes', () => {
  // Named in the recipes, but not a part: a tool, the object in a page, a class and a variable.
  const other = ['check_code', 'content', 'bg-blue-600', '--brand']
  // The names that replace old colours when something is restyled.
  const utilities = /^(?:bg|text)-(?:background|sunken|foreground|muted-foreground|brand-text|brand-soft)$/
  const status = ['panel', 'destructive', 'success', 'warning']
  const known = new Set([
    ...data.parts.flatMap((p) => [p.name, ...p.exports]),
    ...rules.map((r) => r.id),
    ...other,
    ...readdirSync(join(docs, '../starters')),
    ...status,
  ])

  it.each(['recipes.md', ...files])('%s names only parts that exist', (file) => {
    const prose = read(file).replace(/```[\s\S]*?```/g, '')
    const names = [...prose.matchAll(/`([\w-]+)`/g)].map((m) => m[1] as string)
    expect(names.length).toBeGreaterThan(0)
    expect(names.filter((n) => !known.has(n) && !utilities.test(n))).toEqual([])
  })

  it.each(['recipes.md', ...files])('%s links only to files that exist', (file) => {
    const links = [...read(file).matchAll(/\]\((?!https?:)([^)#]+)/g)].map((m) => m[1] as string)
    expect(links.filter((l) => !existsSync(join(docs, file, '..', l)))).toEqual([])
  })

  it('has every file in the index, with a theme and a part to start from', () => {
    expect(data.projects).toHaveLength(files.length)
    for (const f of files) expect(read('recipes.md')).toContain(`](${f})`)
    for (const p of data.projects.filter((p) => !p.title.startsWith('Restyle'))) {
      expect(p.theme, p.title).not.toBe('')
      expect(p.start, p.title).not.toBe('')
    }
  })

  it('keeps the prompt for the owner, and what to leave out off the list of parts', () => {
    for (const f of files) expect(read(f)).toContain('\n## Prompt\n')
    for (const p of data.projects) {
      expect(p.body, p.title).not.toContain('## Prompt')
      expect(p.body, p.title).toMatch(/^## Settle first[\s\S]*^## States people forget/m)
      expect(p.body, p.title).not.toMatch(/\]\((?!https:)/)
    }
    expect(data.projects.find((p) => p.title === 'Small shop')?.parts).not.toContain('rating')
  })
})

describe('plan_page', () => {
  const games = 'Game launch site with press kit'
  const maker = 'Portfolio for someone who makes games and apps'

  it.each([
    ['dark game launch site', games, 'nightshift', ''],
    ['game launch page', games, 'nightshift', ''],
    ['phone app settings screen', 'Phone web app', 'lino', 'Settings'],
    ['settings of a phone app', 'Settings', 'lino', 'Phone web app'],
    ['restyle my landing page', 'Restyle an existing project', 'primer', 'Landing page'],
    ['shop', 'Small shop', 'awning', ''],
    ['pricing page', 'Company page', 'primer', ''],
    ['booking site', 'Booking site', 'awning', ''],
    ['landing page', 'Landing page', 'primer', ''],
    ['landing page for a developer tool', 'Landing page for a developer tool', 'primer', ''],
    ['restyle my dashboard', 'Restyle an existing project', 'chalkline', 'Dashboard'],
    ['online store for ceramics', 'Small shop', 'awning', ''],
    ['appointment page for a barber', 'Booking site', 'awning', ''],
    ['leetcode style learning site', 'Course platform', 'folio', ''],
    ['docs', 'Docs site', 'primer', ''],
    ['portfolio for my games', maker, 'nightshift', ''],
    ['checkout for my shop', 'Form or checkout', 'awning', 'Small shop'],
  ])('%s', async (page, title, theme, also) => {
    const answer = await plan(page)
    expect({ title: answer.title, theme: answer.themes[0], also: answer.also }).toEqual({
      title,
      theme,
      also,
    })
  })

  it.each([
    ['settings', 'Settings'],
    ['login', 'Sign in and sign up'],
    ['sign-in page', 'Sign in and sign up'],
    ['blog', 'Docs and long reading'],
    ['photographer portfolio', 'Portfolio'],
    ['inbox', 'List and detail'],
    ['zeppelin', 'none'],
    ['a site about trains', 'none'],
  ])('a single screen: %s', async (page, title) => expect((await plan(page)).title).toBe(title))

  it('offers a theme only when something speaks for it', async () => {
    expect((await plan('landing page')).themes).toEqual(['primer'])
  })

  it('finds every recipe by its own name, and stays under 1,500 tokens', async () => {
    const twice = ['restyle my landing page', 'restyle my shop', 'checkout for my shop', 'web app dashboard']
    for (const r of data.projects) expect((await plan(r.title)).title).toBe(r.title)
    for (const page of [...data.projects, ...data.recipes].map((r) => r.title).concat(twice))
      expect((await plan(page)).text.length, page).toBeLessThanOrEqual(6000)
  })

  it('names the part to start from and says one line about each', async () => {
    const { text } = await plan('small shop')
    expect(text).toContain('Start with get_part "shop-page"')
    expect(text).toMatch(/^- order-status\b.*: \w/m)
    expect(text).not.toContain('Build my small shop with Keyline')
  })
})

describe('find_parts', () => {
  it.each([
    ['searchable dropdown where the user types to filter a long list of countries', 'combobox'],
    ['a small message in the corner that confirms the file was saved and then disappears', 'toast'],
    ['input for typing a six digit login code sent by email', 'otp-field'],
    ['let the visitor pick a start and end date for a hotel stay', 'date-picker'],
  ])('understands a sentence: %s', async (query, name) => {
    const text = await ask('find_parts', { query })
    expect(text).not.toContain('Nothing in Keyline fits')
    expect(text).toContain(`- ${name} (`)
  })

  it.each([
    'floor plan editor',
    'a drum machine with sixteen pads and a tempo',
    'a viewer that turns a molecule in three dimensions',
    'a family tree editor with portraits',
  ])('has nothing for: %s', async (query) =>
    expect(await ask('find_parts', { query })).toMatch(/^Nothing in Keyline fits/),
  )
})

describe('get_part', () => {
  it('warns that a page holds an invented product', async () => {
    expect(await ask('get_part', { name: 'settings-page' })).toContain('Copy the object settingsContent')
    expect(await ask('get_part', { name: 'docs-page' })).toContain('it must be gone')
    expect(await ask('get_part', { name: 'dialog' })).not.toContain('invented product')
  })

  it('says what an example needs that the install does not bring', async () => {
    const dialog = data.parts.find((p) => p.name === 'dialog')
    const text = await ask('get_part', { name: 'dialog' })
    const more = /^The examples also use: (.*)\. Add them/m.exec(text)?.[1]?.split(', ') ?? []
    for (const name of more) expect(dialog?.needs).not.toContain(name)
    expect(await ask('get_part', { name: 'game-hero' })).toContain('Sample drawings of Keyline')
  })

  it('knows a part by the names people see in code', async () => {
    expect(await ask('get_part', { name: 'DropdownMenu' })).toMatch(/^# Dropdown menu/)
    expect(await ask('get_part', { name: 'DialogContent' })).toMatch(/^# Dialog/)
    expect(await ask('get_part', { name: 'components/ui/button.tsx' })).toMatch(/^# Button/)
  })
})

describe('check_code', () => {
  it('does not pass a path or nothing at all', async () => {
    expect(await ask('check_code', { code: 'src/page.tsx' })).toContain('not its path')
    expect(await ask('check_code', { code: '' })).toContain('not its path')
  })
})
