import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { files, type Project } from './detect.ts'
import type { Kit } from './kit.ts'

const SOURCE = 'MehulKumars/keyline'
const REGISTRY = 'https://mehulkumars.github.io/keyline/r/{name}.json'

export interface Change {
  path: string
  content: string
  how: 'new' | 'changed' | 'same'
}

export interface Plan {
  changes: Change[]
  /** Things worth knowing. */
  notes: string[]
  /** What the person still has to do. */
  todo: string[]
}

/** Puts a block between markers, in place of the old one when there is one. */
export function between(
  text: string,
  start: string,
  end: string,
  body: string,
  insert: (block: string) => string,
) {
  const block = `${start}\n${body}\n${end}`
  const a = text.indexOf(start)
  const b = text.indexOf(end, a)
  return a >= 0 && b > a ? text.slice(0, a) + block + text.slice(b + end.length) : insert(block)
}

const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 12)
const STAMP = /^\/\* From Keyline \(([\da-f]{12})\)\. .*\*\/\n/
const stamp = (body: string) =>
  `/* From Keyline (${hash(body)}). Change it as you like: setup keeps a file that was changed. */\n${body}`
/** True when nobody edited the file since setup wrote it. */
const untouched = (text: string) => {
  const m = STAMP.exec(text)
  return m !== null && hash(text.slice(m[0].length)) === m[1]
}

const from = (file: string, to: string) => {
  const r = relative(dirname(file), to).replaceAll('\\', '/')
  return r.startsWith('.') ? r : `./${r}`
}

export function themeInUse(dir: string): string | undefined {
  const file = join(dir, 'AGENTS.md')
  return existsSync(file)
    ? /<!-- keyline:start -->[\s\S]*?theme `([\w-]+)`/.exec(readFileSync(file, 'utf8'))?.[1]
    : undefined
}

export function plan(p: Project, kit: Kit, themeId: string, replace = false): Plan {
  const theme = kit.themes.find((t) => t.id === themeId)
  if (!theme) throw new Error(`There is no theme "${themeId}".`)
  const changes: Change[] = []
  const notes: string[] = []
  const todo: string[] = []
  const has = (path: string) => existsSync(join(p.dir, path))
  const read = (path: string) =>
    changes.find((c) => c.path === path)?.content ??
    (has(path) ? readFileSync(join(p.dir, path), 'utf8') : '')
  const write = (path: string, content: string) => {
    const old = has(path) ? readFileSync(join(p.dir, path), 'utf8') : null
    const change: Change = { path, content, how: old === null ? 'new' : old === content ? 'same' : 'changed' }
    const at = changes.findIndex((c) => c.path === path)
    if (at < 0) changes.push(change)
    else changes[at] = change
  }

  // 1. The style files.
  const tailwind = p.css !== null
  const home = tailwind
    ? join(dirname(p.css as string), 'keyline')
    : p.kind === 'next'
      ? `${p.src ? 'src/' : ''}app/keyline`
      : p.src
        ? 'src/keyline'
        : 'keyline'
  const styles: [string, string][] = tailwind
    ? [
        ['theme.css', theme.css],
        ['tailwind.css', kit.tailwind],
        ['base.css', kit.base],
      ]
    : [
        ['theme.css', theme.css],
        ['base.css', kit.plainBase],
        ['classes.css', kit.classes],
      ]
  for (const [name, body] of styles) {
    const path = `${home}/${name}`
    if (has(path) && !replace && !untouched(read(path))) {
      notes.push(`Kept ${path}, because it was changed by hand. Use --replace to overwrite it.`)
      continue
    }
    write(path, stamp(body))
  }

  // The saved light or dark choice has to be on <html> before anything is drawn.
  if (p.kind === 'vite' || p.kind === 'html')
    for (const file of files(p.dir, /\.html$/)) {
      const text = read(file)
      // Already there, by hand or from an earlier run that the person then changed.
      if (text.includes('keyline-theme') && !text.includes('<!-- keyline-theme:start -->')) continue
      const script = `<script>${kit.themeScript}</script>`
      const next = between(
        text,
        '<!-- keyline-theme:start -->',
        '<!-- keyline-theme:end -->',
        script,
        (b) => {
          const spot = /[ \t]*(?:<link[^>]*rel=["']?stylesheet|<style\b|<script\b|<\/head>)/i.exec(text)
          return spot ? `${text.slice(0, spot.index)}${b}\n${text.slice(spot.index)}` : text
        },
      )
      if (next !== text) write(file, next)
    }

  // 2. Bring them in.
  const list = styles.map(([n]) => `${home}/${n}`).join(', ')
  const linkIn = (file: string) => {
    const links = styles
      .map(([n]) => `<link rel="stylesheet" href="${from(file, `${home}/${n}`)}">`)
      .join('\n')
    const text = read(file)
    // Before the project's own styles, so those win.
    const next = between(text, '<!-- keyline:start -->', '<!-- keyline:end -->', links, (block) => {
      const spot = /[ \t]*(?:<link[^>]*rel=["']?stylesheet|<style\b|<\/head>)/i.exec(text)
      return spot ? `${text.slice(0, spot.index)}${block}\n${text.slice(spot.index)}` : text
    })
    if (next.includes('<!-- keyline:start -->')) write(file, next)
    else notes.push(`${file} has no <head>, so it was left alone.`)
  }
  const importIn = (file: string) => {
    const lines = styles.map(([n]) => `import '${from(file, `${home}/${n}`)}'`).join('\n')
    const text = read(file)
    const next = between(text, '// keyline:start', '// keyline:end', lines, (block) => {
      if (!file.endsWith('.astro')) {
        const directive = /^\s*['"]use \w+['"];?\n/.exec(text)?.[0] ?? ''
        return `${directive}${block}\n${text.slice(directive.length)}`
      }
      return text.startsWith('---\n') ? `---\n${block}\n${text.slice(4)}` : `---\n${block}\n---\n${text}`
    })
    write(file, next)
  }

  if (tailwind) {
    const css = p.css as string
    const lines = [
      ...theme.fontImports.map((f) => `@import "${f}";`),
      ...styles.map(([n]) => `@import "./keyline/${n}";`),
    ].join('\n')
    const text = read(css)
    write(
      css,
      between(text, '/* keyline:start */', '/* keyline:end */', lines, (block) =>
        text.replace(/^.*@import\s+(?:url\()?["']tailwindcss["'].*$/m, (line) => `${line}\n${block}`),
      ),
    )
  } else if (p.kind === 'html' || p.kind === 'vite') {
    const pages = files(p.dir, /\.html$/)
    for (const f of pages) linkIn(f)
    if (!pages.length) todo.push(`Bring in ${list} where the page starts, in that order.`)
  } else {
    const roots =
      p.kind === 'astro'
        ? files(p.dir, /\.astro$/).filter((f) => /<html\b/.test(read(f)))
        : ['app', 'src/app'].flatMap((d) => ['tsx', 'jsx', 'js'].map((e) => `${d}/layout.${e}`)).filter(has)
    for (const f of roots) importIn(f)
    if (!roots.length) todo.push(`Import ${list} in the layout every page uses, in that order.`)
  }

  // 3. Fonts, and the script that runs the checker.
  if (p.pkg) {
    const text = read('package.json')
    const pkg = JSON.parse(text)
    pkg.scripts = {
      ...pkg.scripts,
      'check-design': pkg.scripts?.['check-design'] ?? 'node .keyline/check.mjs',
    }
    if (tailwind) {
      const missing = Object.entries(theme.fonts).filter(
        ([n]) => !pkg.dependencies?.[n] && !pkg.devDependencies?.[n],
      )
      if (missing.length) {
        pkg.dependencies = Object.fromEntries(
          Object.entries({ ...pkg.dependencies, ...Object.fromEntries(missing) }).sort(([a], [b]) =>
            a < b ? -1 : 1,
          ),
        )
      }
    }
    const indent = /^([ \t]+)"/m.exec(text)?.[1] ?? '  '
    write('package.json', JSON.stringify(pkg, null, indent) + (text.endsWith('\n') ? '\n' : ''))
  }
  const fontNames = Object.keys(theme.fonts)
  if (tailwind) {
    if (fontNames.some((n) => !has(`node_modules/${n}`)))
      todo.push(`Install the fonts, which are now in package.json: ${p.install}`)
  } else
    todo.push(
      p.kind === 'html'
        ? `Fonts: download them and add @font-face, or link them from a public server. Until then the system font shows.\n${fontNames
            .map(
              (n) =>
                `     <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/${n}@${theme.fonts[n]?.replace(/^\D+/, '')}/index.css">`,
            )
            .join('\n')}`
        : `Fonts: ${p.install.replace('install', p.install.startsWith('npm') ? 'install' : 'add')} ${fontNames.join(' ')}, then import each one next to theme.css. Until then the system font shows.`,
    )

  // 4. So that `shadcn add` knows this project and Keyline.
  if (p.react && tailwind) {
    const old = has('components.json') ? JSON.parse(read('components.json')) : null
    const config = old ?? {
      $schema: 'https://ui.shadcn.com/schema.json',
      style: 'base-nova',
      rsc: p.kind === 'next',
      tsx: files(p.dir, /\.tsx?$/).length > 0,
      tailwind: { config: '', css: p.css, baseColor: 'neutral', cssVariables: true },
      iconLibrary: 'phosphor',
      aliases: {
        components: '@/components',
        ui: '@/components/ui',
        lib: '@/lib',
        utils: '@/lib/cn',
        hooks: '@/hooks',
      },
    }
    config.registries = { ...config.registries, '@keyline': REGISTRY }
    write('components.json', `${JSON.stringify(config, null, 2)}\n`)
    const knows = ['tsconfig.json', 'tsconfig.app.json', 'jsconfig.json'].some((f) => /"@\/\*"/.test(read(f)))
    if (!knows)
      todo.push(
        `Make @/ point at ${p.src ? 'src' : 'the project'}: "paths": { "@/*": ["./${p.src ? 'src/' : ''}*"] } in tsconfig.json${
          p.kind === 'vite' ? ', and resolve: { tsconfigPaths: true } in vite.config' : ''
        }.`,
      )
  } else if (p.kind !== 'html')
    notes.push(
      p.oldTailwind
        ? 'This project has Tailwind 3. The parts need Tailwind 4, so only the plain theme was added. Upgrade (npx @tailwindcss/upgrade) and run setup again.'
        : tailwind
          ? 'The parts are React components. This project has no React, so build from the tokens.'
          : `The parts need ${p.react ? '' : 'React and '}Tailwind 4, so only the plain theme was added. Run setup again after adding ${p.react ? 'it' : 'them'}.`,
    )

  // 5. What an agent reads and runs.
  write('.keyline/check.mjs', kit.check)
  write('.keyline/DESIGN.md', kit.design)
  const parts = p.react && tailwind
  if (parts) write('.keyline/parts.md', kit.parts)
  const check = p.pkg ? p.run : 'node .keyline/check.mjs'
  const section = `## Interface: Keyline

This project uses the Keyline design system with the theme \`${theme.id}\`. Follow it for everything a person sees.

- Settle first who is looking, what they came to do, and what they must see first. One loud thing on a screen, the rest quiet.
- ${
    parts
      ? `Before writing any component, look in the index below. Details and when to use what: \`.keyline/parts.md\`. Add one with \`npx shadcn@latest add ${SOURCE}/<name>\`. If nothing fits, build it from the theme's variables and say so.`
      : 'There are ready classes in `classes.css`: `k-button`, `k-panel`, `k-field`, `k-input`, `k-table`, `k-dialog` and more, listed with examples at https://github.com/MehulKumars/keyline/blob/main/docs/without-react.md. Use them first. For the rest build from the variables in the theme file: `background: var(--card)`, `color: var(--muted-foreground)`.'
  }
- Only named colours (${tailwind ? '`bg-card`, `text-muted-foreground`, `text-brand-text`' : '`var(--card)`, `var(--brand-text)`'}). No hex, no Tailwind palette, no sizes off the scale.
- Real content only. No invented customers, numbers or reviews.${
    parts
      ? '\n- On a landing page the first screen shows the product doing its job: \\`hero-demo\\` with a small working or honest example. \\`hero-statement\\` is for things that cannot be shown.'
      : '\n- On a landing page the first screen shows the product doing its job, with a small working or honest example.'
  }
- The rules: \`.keyline/DESIGN.md\`. Read them once before the first page.
- When done, run \`${check}\` and fix what it says. Then look at the page at phone and desktop width, in light and dark.${
    parts ? `\n\nParts, by group:\n\n${kit.index}` : ''
  }`
  const agents = read('AGENTS.md')
  write(
    'AGENTS.md',
    between(agents, '<!-- keyline:start -->', '<!-- keyline:end -->', section, (block) =>
      agents.trim()
        ? `${agents.trimEnd()}\n\n${block}\n`
        : `# ${p.pkg?.name ?? basename(p.dir)}\n\n${block}\n`,
    ),
  )

  // Claude Code reads AGENTS.md by itself only when there is no CLAUDE.md, so import it.
  const claude = has('CLAUDE.md') || !has('.claude/CLAUDE.md') ? 'CLAUDE.md' : '.claude/CLAUDE.md'
  const line = claude === 'CLAUDE.md' ? '@AGENTS.md' : '@../AGENTS.md'
  const linked =
    has(claude) &&
    has('AGENTS.md') &&
    realpathSync(join(p.dir, claude)) === realpathSync(join(p.dir, 'AGENTS.md'))
  if (!linked) {
    const text = read(claude)
    const imports = /^\s*(?:[-*]\s+)?@(?:\.\.?\/)*AGENTS\.md\s*$/m.test(text)
    write(claude, imports ? text : text.trim() ? `${text.trimEnd()}\n\n${line}\n` : `${line}\n`)
  }

  return { changes, notes, todo }
}
