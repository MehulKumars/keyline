// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { emailTheme, renderHtml, renderText, sample, templates } from '../../packages/email/src/index.ts'
import { themes } from '../../packages/tokens/src/themes.ts'

const all = themes.flatMap((spec) =>
  Object.entries(templates).map(([name, make]) => [spec.id, name, emailTheme(spec), make(sample)] as const),
)

describe.each(all)('%s %s', (_id, _name, theme, email) => {
  const html = renderHtml(email, sample.sender, theme)

  it('uses only colours of the theme, written out', () => {
    const known = new Set([...Object.values(theme.light), ...Object.values(theme.dark)])
    // Entities such as &#8199; are not colours.
    const used = html.match(/(?<!&)#[0-9a-f]{3,8}\b/gi) ?? []
    expect(used.length).toBeGreaterThan(5)
    expect(used.filter((c) => !known.has(c))).toEqual([])
    expect(html).not.toMatch(/var\(|oklch\(|rgba?\(|undefined|NaN/)
  })

  it('needs nothing from outside: no style sheet, font, picture or script', () => {
    expect(html).not.toMatch(/<link|@import|@font-face|url\(|<img|<script|src=/i)
  })

  it('is 600 wide, made of tables and ready for dark mode', () => {
    expect(html).toContain('max-width:600px')
    expect(html).toContain('<meta name="color-scheme" content="light dark">')
    expect(html).toContain('@media (prefers-color-scheme:dark)')
    expect(html.match(/<table/g)?.length).toBe(html.match(/<\/table>/g)?.length)
    expect(html.match(/<table(?![^>]*role="presentation")/g)).toBeNull()
    // Gmail cuts off what comes after 102 kB.
    expect(html.length).toBeLessThan(100_000)
  })

  it('has a plain text with every link in it', () => {
    const text = renderText(email, sample.sender)
    expect(text).not.toMatch(/<[a-z]/i)
    for (const b of email.blocks) if (b.type === 'button') expect(text).toContain(b.href)
    if (email.stop) expect(text).toContain(email.stop.href)
  })
})

describe('safety', () => {
  const theme = emailTheme(themes[0] as (typeof themes)[number])
  const email = templates.welcome(sample)

  it('escapes what people typed', () => {
    const html = renderHtml(
      { ...email, subject: '<b>"hi"</b>' },
      { ...sample.sender, name: '<script>' },
      theme,
    )
    expect(html).toContain('&lt;b&gt;&quot;hi&quot;&lt;/b&gt;')
    expect(html).not.toContain('<script>')
  })

  it('refuses links that are not https or mailto', () => {
    const blocks = [{ type: 'button' as const, text: 'Go', href: 'javascript:alert(1)' }]
    expect(() => renderHtml({ ...email, blocks }, sample.sender, theme)).toThrow('must start with https')
  })
})

describe('command', () => {
  const run = (...args: string[]) =>
    spawnSync('node', [join(import.meta.dirname, '../../packages/email/bin/email.ts'), ...args], {
      encoding: 'utf8',
    })

  it('writes an html and a text file for each email', () => {
    const out = mkdtempSync(join(tmpdir(), 'email-'))
    expect(run('--theme', 'rose', '--out', out).status).toBe(0)
    expect(readdirSync(out)).toHaveLength(8)
  })

  it('names the themes when one is misspelled', () => {
    const r = run('--theme', 'linen')
    expect(r.status).toBe(1)
    expect(r.stderr).toContain('rose')
  })
})
