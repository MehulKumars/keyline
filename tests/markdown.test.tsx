import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Markdown, parseMarkdown, safeUrl } from '@/components/ui/markdown'

const html = (source: string) => render(<Markdown source={source} />).container.innerHTML

describe('markdown stays safe', () => {
  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\nscript:alert(1)',
    '\u0001javascript:alert(1)',
    'java\tscript:alert(1)',
    '\u200bjavascript:alert(1)',
    'vbscript:x',
    'data:text/html;base64,PHN2Zz4=',
    'file:///etc/passwd',
    'blob:https://a.example/1',
  ])('refuses %j', (url) => expect(safeUrl(url)).toBeUndefined())

  it.each(['https://a.example/x?y=1:2', '/notes', '#top', 'mailto:ada@a.example', 'notes/a:b', '?q=a:b'])(
    'keeps %j',
    (url) => expect(safeUrl(url)).toBe(url),
  )

  it('keeps the spaces in a file name', () => expect(safeUrl('my notes.md')).toBe('my%20notes.md'))

  it('shows HTML as text', () => {
    const { container } = render(
      <Markdown source={'<script>alert(1)</script>\n\n<img src=x onerror=alert(1)> **ok <b onclick=x>**'} />,
    )
    expect(container.querySelector('script, img, b')).toBeNull()
    expect(container.textContent).toContain('<script>alert(1)</script>')
  })

  it('drops the link but keeps the words of a bad address', () => {
    const { container } = render(
      <Markdown
        source={'[one](javascript:alert(1)) [two](<java script:x>) ![pic](data:text/html,x) <javascript:x>'}
      />,
    )
    expect(container.querySelector('a, img')).toBeNull()
    expect(container.textContent).toContain('one two pic')
  })

  it('cannot be made to set other attributes', () => {
    const { container } = render(<Markdown source={'[a](https://a.example/"onmouseover="alert(1) "t")'} />)
    for (const el of container.querySelectorAll('*')) expect(el.getAttribute('onmouseover')).toBeNull()
  })

  it.each([
    ['brackets', '['.repeat(20000)],
    ['images', '![a]('.repeat(8000)],
    ['stars', '*a '.repeat(20000)],
    ['mixed emphasis', '*_~~**a'.repeat(6000)],
    ['ticks', Array.from({ length: 400 }, (_, i) => '`'.repeat(i + 1)).join(' ')],
    ['quotes', '>'.repeat(20000)],
    ['nested lists', Array.from({ length: 300 }, (_, i) => `${'  '.repeat(i)}- a`).join('\n')],
    ['spaces in a heading', `# a${' '.repeat(50000)}b`],
    ['a pipe wall', `${'|'.repeat(5000)}\n${'|-'.repeat(5000)}`],
    ['an open fence', `\`\`\`\n${'x\n'.repeat(5000)}`],
  ])('does not hang or throw on %s', (_, text) => {
    const start = performance.now()
    parseMarkdown(text)
    expect(performance.now() - start).toBeLessThan(1500)
  })
})

describe('markdown', () => {
  it('nests emphasis the way people write it', () => {
    expect(html('***a*** **b *c*** *d **e***')).toContain(
      '<p><strong><em>a</em></strong> <strong>b <em>c</em></strong> <em>d <strong>e</strong></em></p>',
    )
    expect(html('snake_case_name and 2 * 3 * 4')).toContain('<p>snake_case_name and 2 * 3 * 4</p>')
  })

  it('leaves marks inside code alone', () => {
    expect(html('`**a**` and `` ` ``')).toContain('<code>**a**</code> and <code>`</code>')
  })

  it('ends an address before the full stop', () => {
    render(<Markdown source="See https://a.example/x." />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://a.example/x')
  })

  it('moves headings to fit the page', () => {
    const { container } = render(<Markdown source={'# A\n### B'} idPrefix="doc-" topHeading={3} />)
    expect(container.querySelector('h3')?.id).toBe('doc-a')
    expect(container.querySelector('h4')?.textContent).toBe('B')
  })

  it('reads nested lists, tables and callouts', () => {
    const { container } = render(
      <Markdown source={'- a\n  - b\n- c\n\n| x | y |\n|---|--:|\n| 1 \\| 2 |\n\n> [!TIP]\n> Yes'} />,
    )
    expect(container.querySelector('ul ul li')?.textContent).toBe('b')
    expect(container.querySelectorAll('tbody td')).toHaveLength(2)
    expect(container.querySelector('tbody td')?.textContent).toBe('1 | 2')
    expect(container.querySelector('[data-slot=alert]')?.textContent).toContain('Yes')
  })

  it('writes a ticked task back to its own line', () => {
    const change = vi.fn()
    const source = '```\n- [ ] not me\n```\n\n- [x] a\n  - [ ] b [ ]\n'
    render(<Markdown source={source} onSourceChange={change} />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'b [ ]' }))
    expect(change).toHaveBeenCalledWith('```\n- [ ] not me\n```\n\n- [x] a\n  - [x] b [ ]\n')
  })
})
