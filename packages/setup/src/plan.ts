import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { basename, join, posix, sep } from 'node:path'
import { files, type Project, pagesIn, parse } from './detect.ts'
import type { Kit } from './kit.ts'
import { next } from './next.ts'

const SOURCE = 'MehulKumars/keyline'
/** Paths inside the project always have forward slashes, also on Windows, because they are compared. */
const { dirname, relative } = posix
const REGISTRY = 'https://mehulkumars.github.io/keyline/r/{name}.json'

/** Words people use for parts that have another name here. They save a search in every session. */
const ALIASES = `- Website: navbar or burger menu \`site-header\`, FAQ \`questions\`, testimonial \`quote\`, CTA section \`closing-action\`, logo cloud or tech stack \`logo-row\`, three feature cards \`feature-pair\`, long feature list \`feature-index\`, email signup \`newsletter\`, lightbox \`gallery\`, news bar \`announcement-bar\`
- Over the page: modal \`dialog\`, "are you sure" \`alert-dialog\`, side panel \`sheet\`, bottom sheet \`drawer\`, snackbar \`toast\`, kebab or user menu \`dropdown-menu\`
- Forms: autocomplete or multi select \`combobox\`, free tags \`tag-input\`, upload \`file-drop\`, wizard \`onboarding-steps\`, segmented control \`toggle-group\`
- Apps: KPI \`stat\`, list or settings row \`item\`, sortable table \`data-table\`, table with filter chips \`filter-bar\` above \`table\`, kanban \`board\`, list beside detail \`split-inbox\`, chatbot \`chat\`
- Games: Steam button \`platform-links\`, screenshots \`media-strip\`, roadmap \`release-timeline\`
- Loading: shape is known \`skeleton\`, inside a button \`spinner\`, length is known \`progress\``

export interface Change {
  path: string
  content: string | Buffer
  how: 'new' | 'changed' | 'same' | 'removed'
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
  const b = text.indexOf(end, text.indexOf(start) + 1)
  // The start nearest to that end. An earlier one lost its partner, and what follows it is not ours.
  const a = text.lastIndexOf(start, b)
  return a >= 0 && b > a ? text.slice(0, a) + block + text.slice(b + end.length) : insert(block)
}

const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 12)
const STAMP = /^(?:\/\*|<!--) From Keyline \(([\da-f]{12})\)\. .*(?:\*\/|-->)\n/
/** In a file that has to begin with its own head, the note stands at the end. */
const LAST = /\n<!-- From Keyline \(([\da-f]{12})\)\. .* -->\n$/
const stamp = (body: string, open = '/*', close = '*/') =>
  `${open} From Keyline (${hash(body)}). Change it as you like: setup keeps a file that was changed. ${close}\n${body}`
const stampLast = (body: string) => `${body}\n${stamp(body, '<!--', '-->').split('\n')[0]}\n`
/** Git on Windows changes the line endings. That is not an edit. */
const unix = (text: string) => text.replaceAll('\r\n', '\n')
/** True when nobody edited the file since setup wrote it. */
const untouched = (raw: string) => {
  const text = unix(raw)
  const last = LAST.exec(text)
  if (last) return hash(text.slice(0, last.index)) === last[1]
  const m = STAMP.exec(text)
  return m !== null && hash(text.slice(m[0].length)) === m[1]
}

const from = (file: string, to: string) => {
  const r = relative(dirname(file), to)
  return r.startsWith('.') ? r : `./${r}`
}

export function themeInUse(dir: string): string | undefined {
  const file = join(dir, 'AGENTS.md')
  return existsSync(file)
    ? /<!-- keyline:start -->[\s\S]*?theme `([\w-]+)`/.exec(readFileSync(file, 'utf8'))?.[1]
    : undefined
}

const HUES =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
/** Tailwind's own colours, as a class or as a variable. */
const PALETTE = new RegExp(
  `(?<![\\w-])(?:bg|text|border(?:-[trblxyse])?|ring|from|via|to|fill|stroke|outline|decoration|shadow|accent|caret|divide|placeholder|--color)-(?:${HUES})-\\d{2,3}\\b`,
)

/** The files of a font: its woff2 files as named in the CSS, and its licence. */
const fontFiles = (css: string) => {
  const files = [...css.matchAll(/url\(\.\/(fonts\/[^)]+)\)/g)].map((m) => m[1] as string)
  return [...new Set([...files, ...files.map((f) => `${dirname(f)}/LICENSE`)])]
}

export function plan(p: Project, kit: Kit, themeId: string, replace = false, fonts?: string): Plan {
  const theme = kit.themes.find((t) => t.id === themeId)
  if (!theme) throw new Error(`There is no theme "${themeId}".`)
  const changes: Change[] = []
  const notes: string[] = []
  const todo: string[] = []
  const has = (path: string) => existsSync(join(p.dir, path))
  const read = (path: string) =>
    changes.find((c) => c.path === path)?.content.toString() ??
    (has(path) ? readFileSync(join(p.dir, path), 'utf8') : '')
  const root = realpathSync(p.dir)
  const write = (path: string, content: string) => {
    if (has(path) && !realpathSync(join(p.dir, path)).startsWith(root + sep)) {
      todo.push(
        `${path} is a link to a file outside this project, so it was left alone. Look at it yourself.`,
      )
      return
    }
    const old = has(path) ? readFileSync(join(p.dir, path), 'utf8') : null
    const same = old !== null && unix(old) === unix(content)
    const change: Change = { path, content, how: old === null ? 'new' : same ? 'same' : 'changed' }
    const at = changes.findIndex((c) => c.path === path)
    if (at < 0) changes.push(change)
    else changes[at] = change
  }

  const remove = (path: string) => changes.push({ path, content: '', how: 'removed' })

  // 1. The style files.
  const tailwind = p.css !== null
  const plainHome =
    p.kind === 'next' ? `${p.src ? 'src/' : ''}app/keyline` : p.src ? 'src/keyline' : 'keyline'
  const home = tailwind ? posix.join(dirname(p.css as string), 'keyline') : plainHome
  // Without a package manager the font files come along, so the page needs no other server.
  const faces = theme.fontFaces
  const ownFonts =
    !tailwind && fonts !== undefined && existsSync(join(fonts, '..', fontFiles(faces)[0] ?? '-'))
  // Switching Tailwind's palette off would take the colours out of a finished app, so it waits.
  const painted = tailwind
    ? files(p.dir, /\.(css|mdx|astro|html|vue|svelte|[jt]sx?)$/).filter((f) => PALETTE.test(read(f)))
    : []
  if (painted.length)
    notes.push(
      `Tailwind's own colours stay switched on, because ${painted.length === 1 ? 'a file uses' : `${painted.length} files use`} them: ${painted.slice(0, 3).join(', ')}${painted.length > 3 ? ' and more' : ''}. Text sizes, spacing and corners do follow the theme now, so look at your pages. Run setup again once the colours are replaced.`,
    )
  const styles: [string, string][] = tailwind
    ? [
        ['theme.css', theme.css],
        [
          'tailwind.css',
          painted.length ? kit.tailwind.replace(/^ *--color-\*: initial;\n/m, '') : kit.tailwind,
        ],
        ['base.css', kit.base],
      ]
    : [
        ...(ownFonts ? [['fonts.css', faces] as [string, string]] : []),
        ['theme.css', theme.css],
        ['base.css', kit.plainBase],
        ['classes.css', kit.classes],
      ]
  for (const [name, body] of styles) {
    const path = `${home}/${name}`
    if (has(path) && !replace && !untouched(read(path))) {
      const now = themeInUse(p.dir)
      if (name === 'theme.css' && now && now !== themeId)
        throw new Error(
          `Kept ${path}, because it was changed by hand, so the theme is still ${now}. Use --replace to switch to ${themeId}.`,
        )
      notes.push(`Kept ${path}, because it was changed by hand. Use --replace to overwrite it.`)
      continue
    }
    write(path, stamp(body))
  }
  if (ownFonts)
    for (const file of fontFiles(faces)) {
      const path = `${home}/${file}`
      const content = readFileSync(join(fonts, '..', file))
      if (!has(path) || !readFileSync(join(p.dir, path)).equals(content))
        changes.push({ path, content, how: has(path) ? 'changed' : 'new' })
    }

  // The saved light or dark choice has to be on <html> before anything is drawn.
  const shells = p.kind === 'astro' ? files(p.dir, /\.astro$/).filter((f) => /<html\b/.test(read(f))) : []
  if (p.kind !== 'next')
    for (const file of p.kind === 'astro' ? shells : pagesIn(p.dir, p.kind)) {
      const text = read(file)
      // Already there, by hand or from an earlier run that the person then changed.
      if (text.includes('keyline-theme') && !text.includes('<!-- keyline-theme:start -->')) continue
      const script = `<script${p.kind === 'astro' ? ' is:inline' : ''}>${kit.themeScript}</script>`
      const next = between(
        text,
        '<!-- keyline-theme:start -->',
        '<!-- keyline-theme:end -->',
        script,
        (b) => {
          const head = Math.max(0, text.search(/<head\b/i))
          const spot = /[ \t]*(?:<link[^>]*rel=["']?stylesheet|<style\b|<script\b|<\/head>)/i.exec(
            text.slice(head),
          )
          const at = head + (spot?.index ?? 0)
          return spot ? `${text.slice(0, at)}${b}\n${text.slice(at)}` : text
        },
      )
      if (!next.includes('keyline-theme'))
        todo.push(
          `Paste this at the top of <head>, so light or dark is right from the start:\n     ${script}`,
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
        const directive =
          /^(?:\s|\/\/.*|\/\*(?:(?!\*\/)[\s\S])*\*\/)*['"]use \w+['"];?\r?\n/.exec(text)?.[0] ?? ''
        return `${directive}${block}\n${text.slice(directive.length)}`
      }
      const fence = /^\s*---\r?\n/.exec(text)?.[0]
      return fence ? `${fence}${block}\n${text.slice(fence.length)}` : `---\n${block}\n---\n${text}`
    })
    write(file, next)
  }

  if (tailwind) {
    const css = p.css as string
    // What an earlier run did before there was Tailwind.
    const pages = files(p.dir, /\.(html|astro)$|^layout\.[jt]sx?$/)
    for (const file of pages) {
      const text = read(file)
      const next = text
        .replace(/<!-- keyline:start -->[\s\S]*?<!-- keyline:end -->\r?\n?/, '')
        .replace(/\/\/ keyline:start\r?\n[\s\S]*?\/\/ keyline:end\r?\n?/, '')
      if (next !== text) write(file, next)
    }
    const old = ['theme.css', 'base.css', 'classes.css', 'fonts.css'].map((n) => `${plainHome}/${n}`)
    for (const file of old) {
      if (!has(file) || changes.some((c) => c.path === file)) continue
      if (untouched(read(file))) remove(file)
      else if (!styles.some(([n]) => `${home}/${n}` === file))
        notes.push(`${file} is no longer used, but was changed by hand, so it is still there.`)
    }
    if (
      p.kind === 'astro' &&
      !files(p.dir, /\.(astro|[jt]sx?)$/).some((f) => read(f).includes(basename(css)))
    )
      todo.push(
        shells.length
          ? `Import the stylesheet at the top of ${shells.join(', ')}: import '${from(shells[0] as string, css)}'`
          : `Import ${css} in the layout every page uses.`,
      )
    const lines = [
      ...theme.fontImports.map((f) => `@import "${f}";`),
      ...styles.map(([n]) => `@import "./keyline/${n}";`),
    ].join('\n')
    const text = read(css)
    if (/:root\s*\{[^}]*--(?:background|primary)\s*:/.test(text))
      notes.push(
        `${css} sets --background and other colours of its own below the theme. Those win, so ${theme.title} only shows in part. Take out that :root block, and the .dark block with it, to switch over.`,
      )
    write(
      css,
      between(text, '/* keyline:start */', '/* keyline:end */', lines, (block) =>
        // After the last one, as Tailwind may be brought in piece by piece.
        text.replace(
          /^[\s\S]*@import\s+(?:url\()?["']tailwindcss(?:\/[\w.-]+)?["'].*$/m,
          (head) => `${head}\n${block}`,
        ),
      ),
    )
  } else if (p.kind === 'html' || p.kind === 'vite') {
    const pages = pagesIn(p.dir, p.kind)
    for (const f of pages) linkIn(f)
    if (!pages.length) todo.push(`Bring in ${list} where the page starts, in that order.`)
  } else {
    const roots =
      p.kind === 'astro'
        ? shells
        : ['app', 'src/app'].flatMap((d) => ['tsx', 'jsx', 'js'].map((e) => `${d}/layout.${e}`)).filter(has)
    for (const f of roots) importIn(f)
    if (!roots.length) todo.push(`Import ${list} in the layout every page uses, in that order.`)
  }

  // 3. Fonts, and the script that runs the checker.
  if (p.pkg) {
    const text = read('package.json')
    const pkg = parse(text)
    pkg.scripts = {
      ...pkg.scripts,
      'check-design': pkg.scripts?.['check-design'] ?? 'node .keyline/check.mjs',
      look: pkg.scripts?.look ?? 'node .keyline/look.mjs',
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
  } else if (!ownFonts)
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
      // Astro reads TypeScript without a setting, and the parts are .tsx files.
      tsx: p.kind === 'astro' || files(p.dir, /\.tsx?$/).length > 0,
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
    const inVite = () =>
      files(p.dir, /^vite\.config\.[cm]?[jt]s$/, 0).some((f) => /['"]@\/?['"]|tsconfigPaths/.test(read(f)))
    if (knows && p.kind === 'vite' && !inVite())
      todo.push(
        `Tell Vite about @/ as well. In vite.config: resolve: { tsconfigPaths: true } from Vite 8, or resolve: { alias: { '@': '${p.src ? '/src' : ''}' } }.`,
      )
    const target = [`./${p.src ? 'src/' : ''}*`]
    let written = false
    if (!knows && p.kind === 'astro')
      try {
        const ts = has('tsconfig.json')
          ? JSON.parse(read('tsconfig.json'))
          : { extends: 'astro/tsconfigs/strict' }
        ts.compilerOptions = {
          ...ts.compilerOptions,
          paths: { ...ts.compilerOptions?.paths, '@/*': target },
        }
        write('tsconfig.json', `${JSON.stringify(ts, null, 2)}\n`)
        written = true
      } catch {
        // It has comments in it. Those are worth more than the convenience, so the person does it.
      }
    if (!knows && !written)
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

  if (p.kind === 'next') next(p, kit, home, { has, read, write, notes, todo })

  // 5. What an agent reads and runs.
  write('.keyline/check.mjs', kit.check)
  write('.keyline/look.mjs', kit.look)
  const rules = '.keyline/DESIGN.md'
  if (has(rules) && !replace && !untouched(read(rules)))
    notes.push(`Kept ${rules}, because it was changed by hand. Use --replace to overwrite it.`)
  else write(rules, stampLast(`${theme.design}\n${kit.design.trimEnd()}\n`))
  write('.keyline/pages.md', kit.pages)
  const parts = p.react && tailwind
  if (parts) write('.keyline/parts.md', kit.parts)
  const check = p.pkg ? p.run : 'node .keyline/check.mjs'
  const section = `## Interface: Keyline

This project uses the Keyline design system with the theme \`${theme.id}\`. Follow it for everything a person sees.

- Settle first, in five lines: who is looking, what they came to do, what they must see first, the names of the controls they need for it, and the one loud thing. Everything else is quiet. The page has to keep what these lines promise.
- ${
    parts
      ? `Before writing any component, find it in the list below. Then read its entry, not the whole file: \`grep -A 10 '^### dialog$' .keyline/parts.md\`. It says when to use it, when not, its props, and where a working example is. Read the example before you first use a part made of several pieces, such as dialog, select or field. Add a part with \`npx shadcn@latest add ${SOURCE}/<name>\`. If nothing fits, build it from the theme's variables and say so.
- A whole page comes filled with an invented product. Open its file and replace all text, data, drawings and links. None of the sample may be left.`
      : 'There are ready classes in `classes.css`: `k-button`, `k-panel`, `k-field`, `k-input`, `k-table`, `k-dialog` and more, listed with examples at https://raw.githubusercontent.com/MehulKumars/keyline/main/docs/without-react.md. Use them first. For the rest build from the variables in the theme file: `background: var(--card)`, `color: var(--muted-foreground)`.'
  }
- Only named colours (${tailwind ? '`bg-card`, `text-muted-foreground`, `text-brand-text`' : '`var(--card)`, `var(--brand-text)`'}). No hex, no Tailwind palette, no sizes off the scale.
- Real content only. No invented customers, numbers or reviews.${
    parts
      ? '\n- The first screen of a website shows the thing itself. Software people can try: `hero-demo` with a small working piece. A game, film, place or food: `hero-media` or `game-hero` with real pictures. Only when there is nothing to show yet: `hero-statement`.'
      : '\n- The first screen of a website shows the thing itself: a small working piece of it, or a real picture.'
  }
- The rules and the values of the theme: \`.keyline/DESIGN.md\`. Read it once before the first page.
- What to settle and what comes first, for each kind of page: \`grep -n '^## ' .keyline/pages.md\` lists them. Read the one you are about to build.
- When done, run \`${check}\` and fix what it says. Then start the project and run \`node .keyline/look.mjs <address> --expect "Name of a control, Another one"\` with the controls from your five lines. It opens the page on a phone and a desk, in light and dark, says what is cut off, covered, out of line, unreadable or missing, and takes pictures. Open every picture. Fix, and run it again until it finds nothing and the pictures are good.${
    parts
      ? `\n\nPeople say this, the part is called that:\n\n${ALIASES}\n\nParts, by group:\n\n${kit.index}`
      : ''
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
