import { dirname, join, relative } from 'node:path/posix'
import type { Project } from './detect.ts'
import type { Kit } from './kit.ts'

interface Tools {
  has: (path: string) => boolean
  read: (path: string) => string
  write: (path: string, content: string) => void
  notes: string[]
  todo: string[]
}

const GUIDE = 'https://github.com/MehulKumars/keyline/blob/main/docs/nextjs.md'

/** Start and end of an opening tag. Skips a `>` inside quotes and braces. */
function tag(text: string, name: string): { start: number; end: number } | null {
  const start = text.search(new RegExp(`<${name}(?=[\\s>])`))
  if (start < 0) return null
  let depth = 0
  let quote = ''
  for (let i = start; i < text.length; i++) {
    const c = text[i] as string
    if (quote) {
      if (c === quote) quote = ''
    } else if (depth === 0 && (c === '"' || c === "'")) quote = c
    else if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === '>' && depth === 0) return { start, end: i + 1 }
  }
  return null
}

const within = (text: string, at: { start: number; end: number }, change: (tag: string) => string) =>
  text.slice(0, at.start) + change(text.slice(at.start, at.end)) + text.slice(at.end)

function isolate(open: string): string {
  if (/\bisolate\b/.test(open)) return open
  if (/\sclassName="/.test(open)) return open.replace(/(\sclassName=")/, '$1isolate ')
  if (/\sclassName=\{`/.test(open)) return open.replace(/(\sclassName=\{`)/, '$1isolate ')
  const from = open.indexOf('className={')
  if (from < 0) return open.replace(/^<body/, '<body className="isolate"')
  let depth = 0
  let i = from + 'className='.length
  for (; i < open.length; i++) {
    if (open[i] === '{') depth++
    else if (open[i] === '}' && --depth === 0) break
  }
  const value = open.slice(from + 'className={'.length, i).trim()
  return `${open.slice(0, from)}className={\`isolate \${${value}}\`}${open.slice(i + 1)}`
}

const indentAt = (text: string, at: number) =>
  /^[ \t]*/.exec(text.slice(text.lastIndexOf('\n', at - 1) + 1))?.[0] ?? ''

/** The root layout: light or dark before the first paint, popups above the page, links through the router. */
export function next(p: Project, kit: Kit, home: string, { has, read, write, notes, todo }: Tools) {
  const layout = ['app', 'src/app']
    .flatMap((d) => ['tsx', 'jsx', 'js'].map((e) => `${d}/layout.${e}`))
    .find(has)
  if (!layout) {
    todo.push(`There is no app/layout file, so the theme script and the links were not set up. See ${GUIDE}`)
    return
  }
  let text = read(layout)
  const html = tag(text, 'html')
  if (!html || !tag(text, 'body') || !text.includes('</body>')) {
    todo.push(`${layout} has no <html> and <body> of its own, so it was left alone. See ${GUIDE}`)
    return
  }
  const app = dirname(layout)
  const typed = layout.endsWith('.tsx')
  const imports: string[] = []
  const path = (file: string) => {
    const r = relative(app, file).replace(/\.\w+$/, '')
    return r.startsWith('.') ? r : `./${r}`
  }

  text = within(text, html, (t) =>
    t.includes('suppressHydrationWarning') ? t : t.replace(/\s*>$/, ' suppressHydrationWarning>'),
  )
  text = within(text, tag(text, 'body') as { start: number; end: number }, isolate)

  const deps = { ...(p.pkg?.dependencies as object), ...(p.pkg?.devDependencies as object) }
  if ('next-themes' in deps)
    notes.push(
      'This project has next-themes, so the theme script was left out. Give its ThemeProvider attribute="class".',
    )
  else if (!/themeScript|keyline-theme/.test(text)) {
    const file = `${home}/theme-script.${typed ? 'ts' : 'js'}`
    write(
      file,
      `// From Keyline. Sets light or dark before the page is drawn. Setup writes this file again.\nexport const themeScript =\n  ${JSON.stringify(kit.themeScript)}\n`,
    )
    imports.push(`import { themeScript } from '${path(file)}'`)
    const script = '<script dangerouslySetInnerHTML={{ __html: themeScript }} />'
    const head = tag(text, 'head')
    if (head && !text.slice(head.start, head.end).endsWith('/>')) {
      const pad = `${indentAt(text, head.start)}  `
      text = `${text.slice(0, head.end)}\n${pad}${script}${text.slice(head.end)}`
    } else {
      text = text.replace(/[ \t]*<head\s*\/>\n?/, '')
      const { start, end } = tag(text, 'html') as { start: number; end: number }
      const pad = `${indentAt(text, start)}  `
      text = `${text.slice(0, end)}\n${pad}<head>\n${pad}  ${script}\n${pad}</head>${text.slice(end)}`
    }
  }

  // The parts are React and Tailwind. Without those there is nothing whose links need the router.
  if (p.react && p.css && !text.includes('KeylineProvider')) {
    const config =
      has('components.json') || read('components.json') ? JSON.parse(read('components.json')) : {}
    const lib: string = config.aliases?.lib ?? '@/lib'
    const root =
      /"@\/\*"\s*:\s*\[\s*"([^"*]*)\*"/.exec(read('tsconfig.json'))?.[1] ??
      (layout.startsWith('src/') ? './src/' : './')
    if (!typed || !lib.startsWith('@/'))
      todo.push(
        `Links in the parts reload the page until you add a LinkProvider: ${typed ? `the lib alias "${lib}" is not below @/` : 'this project has no TypeScript'}, so do it by hand. See ${GUIDE}#links`,
      )
    else {
      const link = join(root, lib.slice(2), 'app-link.tsx')
      const provider = `${app}/keyline-provider.tsx`
      if (!has(link)) write(link, kit.appLink)
      if (!has(provider))
        write(
          provider,
          `'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { LinkProvider } from '${path(link)}'

/** Lets the links inside Keyline's parts change the page without a reload. */
export function KeylineProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  return (
    <LinkProvider component={Link} navigate={(href) => router.push(href)}>
      {children}
    </LinkProvider>
  )
}
`,
        )
      imports.push(`import { KeylineProvider } from '${path(provider)}'`)
      const open = tag(text, 'body') as { start: number; end: number }
      const close = text.lastIndexOf('</body>')
      const pad = indentAt(text, open.start)
      const inner = text.slice(open.end, close).trim()
      // Moves the lines in by one step, except where that would change a text.
      const body = inner.includes('`') ? inner : inner.replaceAll('\n', '\n  ')
      text = `${text.slice(0, open.end)}\n${pad}  <KeylineProvider>${
        inner.includes('\n') ? `\n${pad}    ${body}\n${pad}  ` : inner
      }</KeylineProvider>\n${pad}${text.slice(close)}`
    }
  }

  if (imports.length) {
    const first = text.search(/^import\b/m)
    const at = first >= 0 ? first : (/^\s*['"]use \w+['"];?\n/.exec(text)?.[0].length ?? 0)
    text = `${text.slice(0, at)}${imports.join('\n')}\n${text.slice(at)}`
  }
  write(layout, text)

  // The starter's own colours and font come later in the file, so they would win over the theme.
  if (p.css) {
    const own = read(p.css).replace(/\/\* keyline:start \*\/[\s\S]*?\/\* keyline:end \*\//, '')
    const sets = ['--background', '--foreground', '--font-sans', 'font-family'].filter((n) =>
      new RegExp(`(?:^|[\\s{;])${n}\\s*:`).test(own),
    )
    if (sets.length)
      todo.push(
        `${p.css} sets ${sets.join(', ')} after Keyline, so the theme does not show there. Remove those lines if they came with the starter.`,
      )
  }
}
