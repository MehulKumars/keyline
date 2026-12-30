import { describe, expect, it } from 'vitest'
import { parts, propsOf } from '../apps/docs/src/lib/catalog'
import { shorten } from '../apps/docs/src/lib/head'
import { pages, SITE, texts } from '../apps/docs/src/server'
import catalog from '../catalog.json'

const all = await pages()
const files = new Map(await texts())

describe('what a page says about itself', () => {
  it('has a page for every part, and no address twice', () => {
    expect(all.filter((p) => p.at.startsWith('parts/'))).toHaveLength(parts.length)
    expect(new Set(all.map((p) => p.at)).size).toBe(all.length)
  })

  it('has a title of its own that fits in a search result', () => {
    const main = all.filter((p) => p.at === p.path)
    expect(new Set(main.map((p) => p.title)).size).toBe(main.length)
    expect(main.filter((p) => p.title.length > 65).map((p) => p.title)).toEqual([])
  })

  it('says what it is about in a sentence or two', () => {
    expect(
      all.filter((p) => p.description.length < 20 || p.description.length > 190).map((p) => p.at),
    ).toEqual([])
  })

  it('cuts at the end of a sentence, or else at a word', () => {
    expect(shorten('One thing. Another thing that is long.', 20)).toBe('One thing.')
    expect(shorten('One thing that never ends at all', 14)).toBe('One thing…')
  })
})

describe('the pages as plain text', () => {
  it('has one for every page that promises one', () => {
    expect(all.filter((p) => p.text && !files.has(p.text)).map((p) => p.at)).toEqual([])
  })

  it('only links to text that is there', () => {
    const missing = new Set<string>()
    for (const [file, text] of files)
      for (const [, to = ''] of text.matchAll(/\((https:\/\/mehulkumars\.github\.io\/keyline\/[^)\s#]+)/g)) {
        const path = to.slice(SITE.length + 1)
        // Written by the build of the themes or of Baton, or a file that stands there as it is.
        if (/^(design|baton|r)\/|^plain\.html$/.test(path)) continue
        if (!files.has(path) && !all.some((p) => p.at === path)) missing.add(`${file}: ${path}`)
      }
    expect([...missing]).toEqual([])
  })

  it('leaves no link that only works in the repository', () => {
    const loose = [...files].filter(
      ([file, text]) => file.endsWith('.md') && /\]\((?!https?:|#|mailto:)/.test(text),
    )
    // Code may show such a link. Text may not.
    const real = loose.filter(([, text]) =>
      /\]\((?!https?:|#|mailto:)/.test(text.replace(/```[\s\S]*?```|`[^`]*`/g, '')),
    )
    expect(real.map(([file]) => file)).toEqual([])
  })

  it('tells an agent how to add a part, when not to, and how it is used', () => {
    const text = files.get('parts/button.md') ?? ''
    expect(text).toContain('npx shadcn@latest add MehulKumars/keyline/button')
    expect(text).toContain('## Use something else when')
    expect(text).toContain('<Button variant="secondary">')
    expect(text).toContain("variant?: 'primary'|'secondary'")
  })

  it('lists every part and guide in llms.txt', () => {
    const index = files.get('llms.txt') ?? ''
    expect([...files.keys()].filter((f) => f.endsWith('.md') && !index.includes(`${SITE}/${f}`))).toEqual([])
  })
})

describe('what can be set', () => {
  const button = catalog.parts.find((p) => p.name === 'button') as never

  it('takes the line apart without cutting inside a type', () => {
    expect(propsOf({ props: "Grid: rows: {a, b?}[], size?: 's'|'m', onPick?" } as never)).toEqual([
      {
        of: 'Grid',
        props: [
          { name: 'rows', type: '{a, b?}[]' },
          { name: 'size?', type: "'s' | 'm'" },
          { name: 'onPick?', type: '' },
        ],
      },
    ])
    expect(propsOf(button)[0]?.props.map((p) => p.name)).toEqual(['variant?', 'size?', 'loading?'])
  })

  it('loses nothing', () => {
    for (const part of catalog.parts)
      for (const { of, props } of propsOf(part as never)) {
        expect(of, part.name).toMatch(/^[A-Za-z]\w*$/)
        for (const { name } of props) expect(name, `${part.name} ${of}`).toMatch(/^([\w$-]+\??|\.\.\.)$/)
      }
  })
})
