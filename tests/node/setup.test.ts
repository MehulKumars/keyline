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
    expect(pkg.scripts).toMatchObject({
      dev: 'vite',
      'check-design': 'node .keyline/check.mjs',
      look: 'node .keyline/look.mjs',
    })
    expect(p.read('.keyline/look.mjs')).toContain('Keyline page tool')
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
    expect(agents.length).toBeLessThan(9000)
    expect(p.read('CLAUDE.md').trim()).toBe('@AGENTS.md')
    expect(p.read('.keyline/parts.md')).toContain('### dialog')
  })
  it('names only parts that exist, and says where the example is', () => {
    const said = p.read('AGENTS.md').split('the part is called that:')[1]?.split('Parts, by group:')[0] ?? ''
    const names = [...said.matchAll(/`([\w-]+)`/g)].map((m) => m[1])
    expect(names.length).toBeGreaterThan(20)
    for (const n of names) expect(p.read('.keyline/parts.md')).toContain(`\n### ${n}\n`)
    expect(p.read('AGENTS.md')).not.toContain('\\`')
    // The command in AGENTS.md shows ten lines after the name. An entry has to fit.
    const entries = p
      .read('.keyline/parts.md')
      .split(/^(?=### )/m)
      .slice(1)
    for (const e of entries) expect(e.trim().split(/\n## /)[0]?.trim().split('\n').length).toBeLessThan(12)
    const dialog = entries.find((e) => e.startsWith('### dialog\n'))
    expect(dialog).toMatch(/^- Example: https:.*\/registry\/demos\/dialog\.tsx$/m)
    expect(p.read('.keyline/pages.md')).toContain('## Dashboard')
    expect(p.read('.keyline/DESIGN.md')).not.toContain('catalog.json')
    // Its head has to be the first thing in the file, or no tool reads the values.
    expect(p.read('.keyline/DESIGN.md')).toMatch(/^---\nversion: alpha\nname: Keyline Chalkline\n/)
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
  it('stays dark, when the page says so', () => {
    const p = vite()
    p.setup('--theme', 'nightshift')
    const path = join(p.dir, 'index.html')
    const always = p
      .read('index.html')
      .replace(
        /<!-- keyline-theme:start -->[\s\S]*<!-- keyline-theme:end -->/,
        '<!-- keyline-theme: always dark -->',
      )
    writeFileSync(path, always)
    p.setup()
    expect(p.read('index.html')).toBe(always)
  })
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
      /^'use client'\n\/\/ keyline:start\nimport '\.\/keyline\/fonts\.css'/,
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
    expect(layout).toMatch(/^---\n\/\/ keyline:start\nimport '\.\.\/keyline\/fonts\.css'/)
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
    const order = ['theme.css', 'base.css', 'classes.css', 'site.css'].map((f) => html.indexOf(f))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(order[0]).toBeGreaterThan(0)
    expect(p.read('keyline/classes.css')).toContain('.k-button')
    expect(p.read('AGENTS.md')).toContain('k-button')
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

describe('Astro, from plain to Tailwind', () => {
  const p = project({
    'package.json': json({ dependencies: { astro: '6.0.0' } }),
    'tsconfig.json': json({ extends: 'astro/tsconfigs/strict' }),
    'src/layouts/base.astro': '---\n---\n<html lang="en"><head>\n<title>Hi</title>\n</head></html>\n',
  })
  it('sets light or dark inline, before the page is drawn', () => {
    p.setup('--theme', 'primer')
    p.setup('--theme', 'primer')
    const layout = p.read('src/layouts/base.astro')
    expect(count(layout, '<script is:inline>')).toBe(1)
    expect(layout.indexOf('is:inline')).toBeGreaterThan(layout.indexOf('<head>'))
    expect(layout.indexOf('is:inline')).toBeLessThan(layout.indexOf('</head>'))
    expect(layout).toContain("import '../keyline/classes.css'")
  })
  it('takes the plain files away again and says what to import', () => {
    writeFileSync(
      join(p.dir, 'package.json'),
      json({ dependencies: { astro: '6.0.0', react: '19.0.0', tailwindcss: '4.1.0' } }),
    )
    mkdirSync(join(p.dir, 'src/styles'))
    writeFileSync(join(p.dir, 'src/styles/global.css'), '@import "tailwindcss";\n')
    const r = p.setup()
    expect(r.code, r.out).toBe(0)
    expect(p.read('src/layouts/base.astro')).not.toContain('keyline/theme.css')
    expect(p.has('src/keyline/classes.css')).toBe(false)
    expect(p.has('src/keyline/theme.css')).toBe(false)
    expect(p.has('src/styles/keyline/theme.css')).toBe(true)
    expect(r.out).toContain("import '../styles/global.css'")
  })
  it('gets .tsx parts and the @/ path', () => {
    expect(JSON.parse(p.read('components.json')).tsx).toBe(true)
    expect(JSON.parse(p.read('tsconfig.json'))).toEqual({
      extends: 'astro/tsconfigs/strict',
      compilerOptions: { paths: { '@/*': ['./src/*'] } },
    })
  })
})

it('brings the font files and their licence to a plain page', () => {
  const p = project({ 'index.html': '<html><head></head><body></body></html>' })
  const r = p.setup('--theme', 'lino')
  const css = p.read('keyline/fonts.css')
  const files = [...css.matchAll(/url\(\.\/([^)]+)\)/g)].map((m) => m[1] as string)
  expect(files.length).toBeGreaterThan(3)
  for (const f of files) {
    expect(p.has(`keyline/${f}`), f).toBe(true)
    expect(p.has(`keyline/${dirname(f)}/LICENSE`)).toBe(true)
  }
  expect(p.read('index.html')).toContain('keyline/fonts.css')
  expect(r.out + css).not.toContain('https://cdn')
  expect(p.setup().out).not.toMatch(/^ {2}(new|changed) /m)
})

describe('another repository inside the project', () => {
  const sheet = '@import "tailwindcss";\n'
  it.each([
    ['its own .git', { 'a-clone/.git/HEAD': 'ref' }],
    ['the name keyline', { 'a-clone/package.json': '{ "name": "keyline" }' }],
  ])('is left alone when it has %s', (_, mark) => {
    const p = project({
      'package.json': json({ dependencies: { react: '19.0.0' }, devDependencies: { vite: '8.0.0' } }),
      'src/index.css': sheet,
      'a-clone/apps/docs/index.css': sheet,
      'a-clone/index.html': '<html><head></head></html>',
      ...(mark as Record<string, string>),
    })
    expect(p.setup('--theme', 'primer').code).toBe(0)
    expect(p.read('src/index.css')).toContain('keyline/theme.css')
    expect(p.read('a-clone/apps/docs/index.css')).toBe(sheet)
    expect(p.read('a-clone/index.html')).not.toContain('keyline')
  })
  it('src wins over other folders', () => {
    const p = project({
      'package.json': json({ devDependencies: { vite: '8.0.0' } }),
      'examples/index.css': sheet,
      'src/index.css': sheet,
    })
    p.setup('--theme', 'primer')
    expect(p.read('examples/index.css')).toBe(sheet)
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
