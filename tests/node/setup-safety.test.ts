// @vitest-environment node
/** Setup works in other people's projects. These tests are about what it must never do there. */
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { between } from '../../packages/setup/src/plan.ts'

const script = join(import.meta.dirname, '../../packages/setup/dist/setup.mjs')
const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`
const shell = '<!doctype html><html><head></head><body><div id="root"></div></body></html>\n'
const tailwind = '@import "tailwindcss";\n'
const pkg = json({
  name: 'invoices',
  dependencies: { react: '^19.0.0' },
  devDependencies: { vite: '^8.0.0', tailwindcss: '^4.0.0' },
})

function project(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'safety-'))
  const write = (path: string, content: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
  for (const [path, content] of Object.entries(files)) write(path, content)
  return {
    dir,
    write,
    setup: (...args: string[]) => {
      const r = spawnSync('node', [script, ...args], { cwd: dir, encoding: 'utf8' })
      return { code: r.status, out: r.stdout + r.stderr }
    },
    read: (p: string) => readFileSync(join(dir, p), 'utf8'),
    has: (p: string) => existsSync(join(dir, p)),
    /** Every file with its content, so that two moments can be compared. */
    all: () =>
      Object.fromEntries(
        (readdirSync(dir, { recursive: true, encoding: 'utf8' }) as string[])
          .filter((f) => statSync(join(dir, f)).isFile())
          .sort()
          .map((f) => [f, readFileSync(join(dir, f), 'latin1')]),
      ),
  }
}
type Files = Record<string, string>
const changed = (a: Files, b: Files) => Object.keys(a).filter((f) => f in b && a[f] !== b[f])
const gone = (a: Files, b: Files) => Object.keys(a).filter((f) => !(f in b))

describe('running it again', () => {
  const sheets = ['app', 'globals', 'index', 'layout', 'main', 'style', 'styles', 'styles/main', 'css/site']
  it.each(sheets)('changes nothing when the stylesheet is src/%s.css', (name) => {
    const css = `src/${name}.css`
    const p = project({
      'package.json': pkg,
      'index.html': shell,
      [css]: `${tailwind}\n.mine { color: inherit }\n`,
    })
    expect(p.setup('--theme', 'primer').code).toBe(0)
    const first = p.all()
    const again = p.setup()
    expect(again.code, again.out).toBe(0)
    expect(p.all()).toEqual(first)
    expect(again.out).not.toMatch(/^ {2}(new|changed|removed) /m)
    const home = `${dirname(css)}/keyline`
    p.setup('--theme', 'folio')
    expect(p.read(`${home}/theme.css`)).toContain('Folio')
    expect(p.read(`${home}/base.css`)).toContain('@layer base')
    expect(p.read(css)).toContain('.mine')
  })
  it('changes nothing in Next, Astro and plain HTML either', () => {
    const next = { dependencies: { next: '16.0.0', react: '19.0.0', tailwindcss: '4.1.0' } }
    const kinds: Files[] = [
      { 'package.json': json(next), 'app/styles.css': tailwind, 'app/layout.tsx': "import './styles.css'\n" },
      { 'package.json': json({ dependencies: { astro: '6.0.0' } }), 'src/pages/index.astro': shell },
      { 'index.html': shell, 'about/index.html': shell },
    ]
    for (const files of kinds) {
      const p = project(files)
      expect(p.setup('--theme', 'lino').code).toBe(0)
      const first = p.all()
      p.setup()
      expect(p.all()).toEqual(first)
    }
  })
})

describe('files that are not its own', () => {
  const own = {
    'package.json': pkg,
    'index.html': shell,
    'admin.html': shell.replace('</body>', '<script type="module" src="/src/admin.ts"></script></body>'),
    'src/style.css': tailwind,
  }
  const other = {
    'emails/welcome.html': shell,
    'e2e/pages/login.html': shell,
    'tests/fixtures/page.html': shell,
    'playwright-report/index.html': shell,
    'storybook-static/index.html': shell,
    'server/templates/base.html': `{% load static %}${shell}`,
    'server/partials/menu.html': '<style>.a { color: inherit }</style><script>open()</script>',
    'functions/package.json': '{ "name": "functions" }',
    'functions/index.html': shell,
    'functions/app.css': tailwind,
  }
  it.each([
    ['with Tailwind', own],
    ['without', { ...own, 'src/style.css': '' }],
  ])('only touches the pages of the project, %s', (_, files) => {
    const p = project({ ...files, ...other } as Files)
    const before = p.all()
    expect(p.setup('--theme', 'primer').code).toBe(0)
    const after = p.all()
    expect(gone(before, after)).toEqual([])
    for (const f of Object.keys(other)) expect(after[f], f).toBe(before[f])
    expect(changed(before, after)).toEqual(
      expect.arrayContaining(['admin.html', 'index.html', 'package.json']),
    )
  })
  it('does not take server templates or the top of a monorepo for a site', () => {
    for (const files of [
      { 'manage.py': '', 'shop/templates/base.html': `{% load static %}${shell}` },
      { '_layouts/default.html': `---\nlayout: null\n---\n${shell}` },
      { 'package.json': '{ "workspaces": ["apps/*"] }', 'docs/index.html': shell },
      {
        'package.json': '{ "name": "top" }',
        'pnpm-workspace.yaml': '',
        'apps/web/package.json': pkg,
        'apps/web/index.html': shell,
      },
    ] as Files[]) {
      const p = project(files)
      const before = p.all()
      expect(p.setup('--theme', 'primer')).toMatchObject({
        code: 2,
        out: expect.stringContaining('No project'),
      })
      expect(p.all()).toEqual(before)
    }
  })
  it('does not follow a link out of the project', () => {
    const shared = project({ 'CLAUDE.md': 'For all my projects.\n', 'page.html': shell })
    const p = project(own)
    symlinkSync(join(shared.dir, 'CLAUDE.md'), join(p.dir, 'CLAUDE.md'))
    symlinkSync(join(shared.dir, 'page.html'), join(p.dir, 'page.html'))
    symlinkSync('nowhere.css', join(p.dir, 'src/broken.css'))
    const r = p.setup('--theme', 'primer')
    expect(r.code, r.out).toBe(0)
    expect(r.out).toContain('CLAUDE.md is a link')
    expect(shared.all()).toEqual({ 'CLAUDE.md': 'For all my projects.\n', 'page.html': shell })
  })
})

describe('taking files away', () => {
  const plain = {
    'package.json': json({ dependencies: { react: '19.0.0' }, devDependencies: { vite: '8.0.0' } }),
    'index.html': shell,
    'src/main.tsx': '',
  }
  it('only happens to files setup wrote and nobody changed', () => {
    const p = project(plain)
    p.setup('--theme', 'primer')
    p.write('src/keyline/mine.css', '.mine {}\n')
    p.write('src/keyline/classes.css', `${p.read('src/keyline/classes.css')}.also-mine {}\n`)
    p.write('src/styles/app.css', tailwind)
    const before = p.all()
    p.setup()
    expect(
      gone(before, p.all())
        .filter((f) => f.endsWith('.css'))
        .sort(),
    ).toEqual(['src/keyline/base.css', 'src/keyline/fonts.css', 'src/keyline/theme.css'])
    expect(p.read('src/keyline/classes.css')).toContain('.also-mine')
  })
  it('never happens to a file that was there before setup', () => {
    const p = project({
      ...plain,
      'src/styles/app.css': tailwind,
      'src/keyline/theme.css': ':root { --a: 1 }\n',
    })
    p.setup('--theme', 'primer')
    p.setup()
    expect(p.read('src/keyline/theme.css')).toBe(':root { --a: 1 }\n')
  })
  it('leaves what stands between a broken marker and the next block', () => {
    const put = (text: string) => between(text, '<start>', '<end>', 'new', (b) => `${text}\n${b}\n`)
    const once = put('<start>\nold\nMy own notes.')
    expect(put(once)).toBe(once)
    expect(once).toContain('My own notes.')
  })
})

describe('what people changed', () => {
  const app = { 'package.json': pkg, 'index.html': shell, 'src/index.css': tailwind }
  it('stays in the rules, until --replace', () => {
    const p = project(app)
    p.setup('--theme', 'primer')
    p.write('.keyline/DESIGN.md', `${p.read('.keyline/DESIGN.md')}\nOur logo is always left.\n`)
    expect(p.setup().out).toContain('Kept .keyline/DESIGN.md')
    expect(p.read('.keyline/DESIGN.md')).toContain('Our logo is always left.')
    p.setup('--replace')
    expect(p.read('.keyline/DESIGN.md')).not.toContain('Our logo is always left.')
  })
  it("keeps Tailwind's own colours while the app still uses them", () => {
    const p = project({ ...app, 'src/app.tsx': 'export const A = () => <p className="bg-blue-600">Hi</p>\n' })
    const sheet = 'src/keyline/tailwind.css'
    expect(p.setup('--theme', 'primer').out).toContain('src/app.tsx')
    expect(p.read(sheet)).not.toContain('--color-*: initial')
    expect(p.read(sheet)).toContain('--color-card')
    p.write('src/app.tsx', 'export const A = () => <p className="bg-primary">Hi</p>\n')
    p.setup()
    expect(p.read(sheet)).toContain('--color-*: initial')
  })
  it('never ends up with half of a theme', () => {
    const p = project(app)
    p.setup('--theme', 'primer')
    p.write('src/keyline/theme.css', p.read('src/keyline/theme.css').replace('0.870vw', '0.87vw'))
    const before = p.all()
    const r = p.setup('--theme', 'folio')
    expect(r).toMatchObject({ code: 1, out: expect.stringContaining('the theme is still primer') })
    expect(p.all()).toEqual(before)
  })
  it('says when the stylesheet has colours that win over the theme', () => {
    const p = project({ ...app, 'src/index.css': `${tailwind}:root {\n  --background: oklch(1 0 0);\n}\n` })
    expect(p.setup('--theme', 'primer').out).toContain('Those win')
  })
  it('all goes back when a file cannot be written', () => {
    const p = project({ ...app, '.keyline': 'a file where setup wants a folder' })
    const before = p.all()
    const r = p.setup('--theme', 'primer')
    expect(r).toMatchObject({ code: 1, out: expect.stringContaining('Nothing was changed') })
    expect(p.all()).toEqual(before)
  })
})

describe('projects from Windows', () => {
  const dos = (s: string) => s.replaceAll('\n', '\r\n')
  it('puts the imports inside the front matter of Astro', () => {
    const p = project({
      'package.json': json({ dependencies: { astro: '6.0.0' } }),
      'src/layouts/base.astro': dos(`---\nconst { title } = Astro.props\n---\n${shell}`),
    })
    p.setup('--theme', 'primer')
    const layout = p.read('src/layouts/base.astro').replaceAll('\r', '')
    expect(layout.match(/^---$/gm)).toHaveLength(2)
    expect(layout).toMatch(/^---\n\/\/ keyline:start\n[\s\S]*\/\/ keyline:end\nconst \{ title \}/)
  })
  it("keeps 'use client' first in Next, also under a comment", () => {
    for (const top of ['', '/* (c) us */\n// a layout\n']) {
      const p = project({
        'package.json': json({ dependencies: { next: '16.0.0', react: '19.0.0' } }),
        'app/layout.tsx': dos(`${top}'use client'\nexport default () => null\n`),
      })
      p.setup('--theme', 'primer')
      const layout = p.read('app/layout.tsx')
      expect(layout.indexOf("'use client'")).toBeLessThan(layout.indexOf('import '))
    }
  })
  it('does not take new line endings for an edit', () => {
    const p = project({ 'package.json': pkg, 'index.html': shell, 'src/index.css': tailwind })
    p.setup('--theme', 'primer')
    for (const f of Object.keys(p.all())) p.write(f, dos(p.read(f)))
    const again = p.setup()
    expect(again.out).not.toContain('changed by hand')
    expect(again.out).not.toMatch(/^ {2}(new|changed|removed) /m)
    p.setup('--theme', 'folio')
    expect(p.read('src/keyline/theme.css')).toContain('Folio')
  })
  it('reads a package.json with an invisible mark in front', () => {
    const p = project({ 'package.json': `\uFEFF${pkg}`, 'index.html': shell, 'src/index.css': tailwind })
    expect(p.setup('--theme', 'primer').code).toBe(0)
  })
})

describe('seeing what is there', () => {
  it('Tailwind brought in piece by piece', () => {
    const p = project({
      'package.json': pkg,
      'index.html': shell,
      'src/index.css':
        '@layer theme, base, components, utilities;\n@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities);\n.mine {}\n',
    })
    p.setup('--theme', 'primer')
    const css = p.read('src/index.css')
    const at = ['utilities.css', 'keyline:start', 'keyline:end', '.mine'].map((x) => css.indexOf(x))
    expect(at).toEqual([...at].sort((a, b) => a - b))
    expect(at[0]).toBeGreaterThan(0)
  })
  it('the package manager of a monorepo, from inside one app', () => {
    const p = project({ 'pnpm-lock.yaml': '', 'pnpm-workspace.yaml': '', 'apps/web/package.json': pkg })
    p.write('apps/web/index.html', shell)
    expect(p.setup('--theme', 'primer', '--dir', 'apps/web').out).toContain('pnpm run check-design')
  })
  it('that Vite does not know @/ yet', () => {
    const paths = '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }'
    const files = {
      'package.json': pkg,
      'index.html': shell,
      'src/index.css': tailwind,
      'tsconfig.json': paths,
    }
    expect(project(files).setup('--theme', 'primer').out).toContain('Tell Vite about @/')
    const config = 'export default { resolve: { tsconfigPaths: true } }\n'
    expect(project({ ...files, 'vite.config.ts': config }).setup('--theme', 'primer').out).not.toContain(
      'Tell Vite',
    )
  })
})
