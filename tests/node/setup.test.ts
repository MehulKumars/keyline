// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { withoutUtilities } from '../../packages/setup/src/load.ts'

const script = join(import.meta.dirname, '../../packages/setup/dist/setup.mjs')

function project(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'setup-'))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
  const run = (file: string, ...args: string[]) => {
    const r = spawnSync('node', [file, ...args], { cwd: dir, encoding: 'utf8' })
    return { code: r.status, out: r.stdout + r.stderr }
  }
  return {
    dir,
    setup: (...args: string[]) => run(script, ...args),
    check: () => run('.keyline/check.mjs'),
    read: (p: string) => readFileSync(join(dir, p), 'utf8'),
    has: (p: string) => existsSync(join(dir, p)),
  }
}
const count = (text: string, part: string) => text.split(part).length - 1
const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`

const vite = () =>
  project({
    'package.json': json({
      name: 'invoices',
      scripts: { dev: 'vite' },
      dependencies: { react: '^19.0.0' },
      devDependencies: { vite: '^8.0.0', tailwindcss: '^4.0.0' },
    }),
    'index.html': '<!doctype html><html><head></head><body><div id="root"></div></body></html>',
    'tsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
    'src/index.css': '@import "tailwindcss";\n\n.mine { color: inherit; }\n',
    'src/app.tsx': 'export const App = () => <h1>Invoices</h1>\n',
  })

describe('Vite with Tailwind 4', () => {
  const p = vite()
  const first = p.setup('--theme', 'chalkline')
  it('adds the styles after Tailwind and before the project', () => {
    expect(first.code, first.out).toBe(0)
    const css = p.read('src/index.css')
    const order = [
      '@import "tailwindcss"',
      '@fontsource-variable/',
      'keyline/theme.css',
      'keyline/tailwind.css',
      'keyline/base.css',
      '.mine',
    ]
    const at = order.map((o) => css.indexOf(o))
    expect(at).toEqual([...at].sort((a, b) => a - b))
    expect(at[0]).toBe(0)
    expect(p.read('src/keyline/theme.css')).toContain('Chalkline')
  })
  it('sets up shadcn, the fonts and the checker', () => {
    const config = JSON.parse(p.read('components.json'))
    expect(config.registries['@keyline']).toContain('{name}')
    expect(config.tailwind.css).toBe('src/index.css')
    const pkg = JSON.parse(p.read('package.json'))
    expect(pkg.scripts).toMatchObject({ dev: 'vite', 'check-design': 'node .keyline/check.mjs' })
    expect(Object.keys(pkg.dependencies).some((d) => d.startsWith('@fontsource-variable/'))).toBe(true)
    expect(first.out).toContain('npm install')
    expect(first.out).not.toContain('Make @/')
  })
  it('sets light or dark before the page is drawn, once', () => {
    expect(count(p.read('index.html'), "localStorage.getItem('keyline-theme')")).toBe(1)
    p.setup('--theme', 'chalkline')
    expect(count(p.read('index.html'), '<!-- keyline-theme:start -->')).toBe(1)
    expect(JSON.parse(p.read('components.json')).aliases.utils).toBe('@/lib/cn')
    expect(p.read('.keyline/parts.md')).toContain('- Props: ')
  })
  it('tells agents, with the parts index in reach', () => {
    const agents = p.read('AGENTS.md')
    expect(agents).toMatch(/^# invoices/)
    expect(agents).toContain('dialog')
    expect(agents.length).toBeLessThan(8000)
    expect(p.read('CLAUDE.md').trim()).toBe('@AGENTS.md')
    expect(p.read('.keyline/parts.md')).toContain('### dialog')
  })
  it('passes its own checker', () => expect(p.check()).toMatchObject({ code: 0 }))
  it('changes nothing the second time, and remembers the theme', () => {
    const again = p.setup()
    expect(again.code, again.out).toBe(0)
    expect(again.out).not.toMatch(/^ {2}(new|changed) /m)
  })
  it('switches theme, but keeps a file that was changed by hand', () => {
    expect(p.setup('--theme', 'folio').code).toBe(0)
    expect(p.read('src/keyline/theme.css')).toContain('Folio')
    const css = p.read('src/index.css')
    expect(count(css, 'keyline:start')).toBe(1)
    expect(count(p.read('AGENTS.md'), 'keyline:start')).toBe(1)

    writeFileSync(join(p.dir, 'src/keyline/theme.css'), `${p.read('src/keyline/theme.css')}/* mine */\n`)
    const kept = p.setup('--theme', 'primer')
    expect(kept.out).toContain('Kept src/keyline/theme.css')
    expect(p.read('src/keyline/theme.css')).toContain('/* mine */')
    p.setup('--theme', 'primer', '--replace')
    expect(p.read('src/keyline/theme.css')).not.toContain('/* mine */')
  })
})

describe('what is already there', () => {
  it('stays: agent files, components.json, scripts', () => {
    const p = vite()
    writeFileSync(join(p.dir, 'AGENTS.md'), '# Invoices\n\nRun the tests.\n')
    writeFileSync(join(p.dir, 'CLAUDE.md'), 'Be brief.\n')
    writeFileSync(
      join(p.dir, 'components.json'),
      json({ style: 'x', aliases: { ui: '@/kit' }, registries: { '@a': 'b' } }),
    )
    p.setup('--theme', 'primer')
    p.setup('--theme', 'primer')
    expect(p.read('AGENTS.md')).toMatch(/^# Invoices\n\nRun the tests\.\n\n<!-- keyline:start -->/)
    expect(p.read('CLAUDE.md')).toBe('Be brief.\n\n@AGENTS.md\n')
    expect(JSON.parse(p.read('components.json'))).toMatchObject({
      style: 'x',
      aliases: { ui: '@/kit' },
      registries: { '@a': 'b', '@keyline': expect.any(String) },
    })
  })
  it('leaves a CLAUDE.md that is a link to AGENTS.md', () => {
    const p = vite()
    writeFileSync(join(p.dir, 'AGENTS.md'), '# Invoices\n')
    symlinkSync('AGENTS.md', join(p.dir, 'CLAUDE.md'))
    p.setup('--theme', 'primer')
    expect(p.read('AGENTS.md')).not.toContain('@AGENTS.md')
  })
  it('a dry run writes nothing', () => {
    const p = vite()
    const r = p.setup('--theme', 'primer', '--dry-run')
    expect(r.out).toContain('nothing was changed')
    expect(r.out).toContain('AGENTS.md')
    expect(p.has('AGENTS.md')).toBe(false)
    expect(p.read('src/index.css')).not.toContain('keyline')
  })
})

describe('other projects', () => {
  it('Next with Tailwind 4', () => {
    const p = project({
      'package.json': json({
        name: 'n',
        dependencies: { next: '16.0.0', react: '19.0.0', tailwindcss: '4.1.0' },
      }),
      'app/globals.css': "@import 'tailwindcss';\n",
      'app/layout.tsx': "import './globals.css'\n",
      'pnpm-lock.yaml': '',
    })
    const r = p.setup('--theme', 'primer')
    expect(p.read('app/globals.css')).toContain('@import "./keyline/theme.css";')
    expect(JSON.parse(p.read('components.json')).rsc).toBe(true)
    expect(r.out).toContain('pnpm install')
    expect(r.out).toContain('Make @/ point at the project')
  })
  it('Next gets the theme script, the router links and popups above the page, once', () => {
    const p = project({
      'package.json': json({ dependencies: { next: '16.0.0', react: '19.0.0', tailwindcss: '4.1.0' } }),
      'tsconfig.json': '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
      'src/app/globals.css': '@import "tailwindcss";\n:root {\n  --background: white;\n}\n',
      'src/app/layout.tsx':
        'import "./globals.css";\n\nexport default function Layout({ children }) {\n  return (\n    <html lang="en" className={`${a.b} x`}>\n      <body className={cn("p", { m: 1 > 0 })}>{children}</body>\n    </html>\n  );\n}\n',
    })
    const first = p.setup('--theme', 'primer')
    const layout = p.read('src/app/layout.tsx')
    expect(layout).toContain('className={`${a.b} x`} suppressHydrationWarning>')
    expect(layout).toContain('<script dangerouslySetInnerHTML={{ __html: themeScript }} />')
    expect(layout).toContain('<body className={`isolate ${cn("p", { m: 1 > 0 })}`}>')
    expect(layout).toContain('<KeylineProvider>{children}</KeylineProvider>')
    expect(p.read('src/app/keyline-provider.tsx')).toContain("from '../lib/app-link'")
    expect(p.has('src/lib/app-link.tsx')).toBe(true)
    expect(p.read('src/app/keyline/theme-script.ts')).toContain('keyline-theme')
    expect(first.out).toContain('sets --background after Keyline')
    p.setup('--theme', 'primer')
    expect(p.read('src/app/layout.tsx')).toBe(layout)
  })
  it('Next without Tailwind gets the plain theme in its layout', () => {
    const p = project({
      'package.json': json({ dependencies: { next: '16.0.0', react: '19.0.0' } }),
      'src/app/layout.tsx': "'use client'\nimport './globals.css'\nexport default () => null\n",
    })
    const r = p.setup('--theme', 'primer')
    expect(p.read('src/app/layout.tsx')).toMatch(
      /^'use client'\n\/\/ keyline:start\nimport '\.\/keyline\/theme\.css'/,
    )
    expect(p.has('components.json')).toBe(false)
    expect(r.out).toContain('need Tailwind 4')
    expect(p.read('AGENTS.md')).toContain('var(--card)')
  })
  it('Astro without Tailwind imports the theme in each page shell', () => {
    const p = project({
      'package.json': json({ dependencies: { astro: '6.0.0' } }),
      'src/layouts/base.astro':
        '---\nconst { title } = Astro.props\n---\n<html lang="en"><head></head></html>\n',
      'src/pages/index.astro': '<p>Hi</p>\n',
    })
    for (let i = 0; i < 2; i++) expect(p.setup('--theme', 'folio').code).toBe(0)
    const layout = p.read('src/layouts/base.astro')
    expect(layout).toMatch(/^---\n\/\/ keyline:start\nimport '\.\.\/keyline\/theme\.css'/)
    expect(count(layout, 'keyline:start')).toBe(1)
    expect(p.read('src/pages/index.astro')).not.toContain('keyline')
    expect(p.read('src/keyline/base.css')).not.toContain('@utility')
  })
  it('plain HTML links the theme before the styles of the page', () => {
    const p = project({
      'index.html':
        '<!doctype html>\n<html>\n<head>\n  <link rel="stylesheet" href="site.css">\n</head>\n<body><h1>Tides</h1></body>\n</html>\n',
      'about/index.html': '<html><head><title>About</title></head><body></body></html>',
      'site.css': 'h1 { color: var(--brand-text); }\n',
    })
    for (let i = 0; i < 2; i++) expect(p.setup('--theme', 'enamel').code).toBe(0)
    const html = p.read('index.html')
    expect(html.indexOf('./keyline/theme.css')).toBeLessThan(html.indexOf('site.css'))
    expect(count(html, 'keyline:start')).toBe(1)
    expect(p.read('about/index.html')).toContain('href="../keyline/theme.css"')
    expect(p.has('package.json')).toBe(false)
    expect(p.check().code).toBe(0)
  })
  it('Tailwind 3 gets the plain theme and is told why', () => {
    const p = project({
      'package.json': json({
        dependencies: { react: '19.0.0' },
        devDependencies: { vite: '8.0.0', tailwindcss: '^3.4.0' },
      }),
      'index.html': '<html><head></head></html>',
      'src/index.css': '@tailwind base;\n',
    })
    expect(p.setup('--theme', 'primer').out).toContain('Tailwind 3')
    expect(p.read('src/index.css')).toBe('@tailwind base;\n')
  })
})

describe('mistakes', () => {
  it('says what is wrong and what there is', () => {
    const p = vite()
    expect(p.setup()).toMatchObject({ code: 2, out: expect.stringContaining('chalkline') })
    expect(p.setup('--theme', 'beige').out).toContain('no theme "beige"')
    expect(p.setup('--them', 'primer').code).toBe(2)
    expect(project({ 'notes.txt': 'x' }).setup('--theme', 'primer').out).toContain('No project found')
  })
})

it('cuts Tailwind utilities out, with their comments, and nothing else', () => {
  const css =
    '/* keep */\n.a { b: c; }\n/* go */\n@utility x {\n  a: b;\n  &::after { c: d; }\n}\n.e { f: g; }'
  expect(withoutUtilities(css).replace(/\s+/g, ' ')).toBe('/* keep */ .a { b: c; } .e { f: g; }')
})
