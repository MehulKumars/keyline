// @vitest-environment node
/** The brand and email commands write into folders where people keep their own files. */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

// Drawing a kit takes a few seconds on a busy machine.
vi.setConfig({ testTimeout: 60_000 })

const command = (name: string) => join(import.meta.dirname, `../../packages/${name}/bin/${name}.ts`)
function folder(name: string) {
  const dir = mkdtempSync(join(tmpdir(), 'keep-'))
  return {
    run: (...args: string[]) => {
      const r = spawnSync('node', [command(name), ...args], { cwd: dir, encoding: 'utf8' })
      return { code: r.status, out: r.stdout + r.stderr }
    },
    write: (p: string, content: string) => writeFileSync(join(dir, p), content),
    read: (p: string) => readFileSync(join(dir, p), 'utf8'),
    has: (p: string) => existsSync(join(dir, p)),
  }
}

describe('brand', () => {
  const args = ['--name', 'Earshot', '--out', '.']
  it('stops before it writes over an icon or manifest, until --replace', () => {
    const f = folder('brand')
    f.write('site.webmanifest', '{ "shortcuts": [] }\n')
    const r = f.run(...args)
    expect(r).toMatchObject({ code: 1, out: expect.stringContaining('site.webmanifest') })
    expect(f.read('site.webmanifest')).toContain('shortcuts')
    expect(f.has('favicon.ico')).toBe(false)
    expect(f.run(...args, '--replace').code).toBe(0)
    expect(f.read('site.webmanifest')).toContain('Earshot')
    expect(f.run(...args).code, 'the same again').toBe(0)
  })
  it.each([
    ['https://earshot.app', '/earshot/', 'https://earshot.app/earshot/og.png'],
    ['https://a.github.io/earshot', '/earshot/', 'https://a.github.io/earshot/og.png'],
    ['https://a.github.io/earshot', '', 'https://a.github.io/earshot/og.png'],
  ])('the share picture of %s with base "%s"', (url, base, og) => {
    const f = folder('brand')
    f.run(...args, '--url', url, ...(base ? ['--base', base] : []))
    expect(f.read('head.html')).toContain(`content="${og}"`)
  })
})

describe('email', () => {
  it('stops before it writes over a template, until --replace', () => {
    const f = folder('email')
    f.write('receipt.html', '<p>Mine</p>')
    expect(f.run('--out', '.')).toMatchObject({ code: 1, out: expect.stringContaining('receipt.html') })
    expect(f.read('receipt.html')).toBe('<p>Mine</p>')
    expect(f.has('welcome.html')).toBe(false)
    expect(f.run('--out', '.', '--replace').code).toBe(0)
    expect(f.run('--out', '.').code, 'the same again').toBe(0)
  })
  it('says which parts are still the sample', () => {
    const f = folder('email')
    f.write('mine.json', '{ "code": { "code": "123456", "minutes": 5, "device": "Safari" } }')
    expect(f.run('--data', 'mine.json', '--only', 'sign-in-code').out).toContain('has no sender')
    expect(f.run('--out', 'all').out).not.toContain('has no')
  })
})
