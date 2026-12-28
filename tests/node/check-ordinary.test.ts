// @vitest-environment node
/** Ordinary code that the checker once complained about, and habits it once missed. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { check } from '../../packages/check/src/index.ts'

const found = (code: string, file = 'src/page.tsx') => check(code, file).findings.map((f) => f.rule)
const page = (jsx: string, top = '') => `${top}\nexport function Page() {\n  return <main>${jsx}</main>\n}\n`

describe('leaves alone', () => {
  it.each([
    ['a package scope', page('<Button>Save</Button>', "import { Button } from '@acme/ui/button'")],
    ['a well-known address', "const path = '/.well-known/acme-challenge/x'\n"],
    ['a link in a list', "const nav = [{ label: 'Feed', href: '#feed' }]\n"],
    ['a selector in code', "document.querySelector('#add')\n"],
    ['an imported picture', page('<Image src={logo} alt="Logo" />', "import logo from './logo.png'")],
    ['a CSS module', page('<img src="/a.png" alt="A boat" className={styles.boat} />')],
    ['an icon called Image', page('<Image size={16} />', "import { Image } from 'lucide-react'")],
    ['a variant that is called green', page('<Badge color="green">Paid</Badge>')],
  ])('%s', (_, code) => expect(found(code)).toEqual([]))
  it('selectors that look like a colour', () =>
    expect(
      found('#feed { gap: 1rem }\n#add:hover { gap: 2rem }\n.a { white-space: nowrap }', 'a.css'),
    ).toEqual([]))
  it.each(['astro', 'vue', 'svelte'])('a size in the <style> of the same file, %s', (ext) =>
    expect(
      found(`<img class="logo" src="/a.png" alt="A boat">\n<style>.logo { width: 4rem }</style>`, `a.${ext}`),
    ).toEqual([]),
  )
})

describe('catches', () => {
  it.each([
    [
      'what comes after accept="image/*"',
      '<input type="file" accept="image/*" /><p className="bg-red-500">Hi</p>{/* rows */}',
      'palette-color',
    ],
    ['a named colour in a style', '<p style={{ background: "purple" }}>Hi</p>', 'raw-color'],
    ['a named colour as the second style', '<p style={{ margin: 0, color: "white" }}>Hi</p>', 'raw-color'],
    ['white text you can see through', '<p className="text-white/70">Hi</p>', 'black-white'],
    ['a picture with an address but no size', '<Image src={user.photo} alt="Ana" />', 'image-size'],
    ['a made-up company', '<p>Acme Inc, since 1999.</p>', 'filler'],
  ])('%s', (_, jsx, rule) => expect(found(page(jsx))).toContain(rule))
  it('a named colour in a stylesheet', () =>
    expect(found('.a { color: white; border: 1px solid black }', 'a.css')).toEqual([
      'raw-color',
      'raw-color',
    ]))
  it('raw colours in CSS after an id', () =>
    expect(found('#feed { color: #333 }', 'a.css')).toEqual(['raw-color']))
})

describe('the command', () => {
  const bundle = join(import.meta.dirname, '../../packages/check/dist/check.mjs')
  const run = (files: Record<string, string>, ready = (_: string) => {}) => {
    const dir = mkdtempSync(join(tmpdir(), 'ordinary-'))
    for (const [f, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, f)), { recursive: true })
      writeFileSync(join(dir, f), content)
    }
    ready(dir)
    const r = spawnSync('node', [bundle], { cwd: dir, encoding: 'utf8' })
    return { code: r.status, out: r.stdout + r.stderr }
  }
  const good = page('<p>Hi</p>')
  it('does not pass a folder with nothing to check', () =>
    expect(run({ 'notes.txt': 'x' })).toMatchObject({
      code: 2,
      out: expect.stringContaining('Nothing to check'),
    }))
  it('steps over broken links and links that lead back', () => {
    const r = run({ 'src/page.tsx': good }, (dir) => {
      symlinkSync('nowhere.css', join(dir, 'src/broken.css'))
      symlinkSync('..', join(dir, 'src/up'))
    })
    expect(r).toMatchObject({ code: 0, out: expect.stringContaining('1 file:') })
  })
  it('lets the parts of a project use raw elements, wherever it keeps them', () =>
    expect(
      run({
        'components.json': '{ "aliases": { "ui": "@/kit" } }',
        'src/kit/button.tsx': 'export const Button = () => <button type="button">Hi</button>\n',
        'src/page.tsx': good,
      }),
    ).toMatchObject({ code: 0 }))
})
