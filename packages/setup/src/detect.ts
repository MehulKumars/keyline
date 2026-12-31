import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'

export type Kind = 'vite' | 'next' | 'astro' | 'html'

export interface Project {
  dir: string
  kind: Kind
  react: boolean
  /** The CSS file that brings in Tailwind 4, or null when there is none. */
  css: string | null
  /** Tailwind 3 or older, which Kulfi UI's utilities do not work with. */
  oldTailwind: boolean
  pkg: Record<string, unknown> | null
  src: boolean
  install: string
  run: string
}

const SKIP =
  /^(node_modules|dist|build|out|coverage|public|vendor|target|venv|env|_site|storybook-static|playwright-report|test-results|tests?|__tests__|fixtures|e2e)$|^\./

/** Some editors on Windows put an invisible mark in front, which JSON does not allow. */
export const parse = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''))

const nameIn = (dir: string) => {
  try {
    return parse(readFileSync(join(dir, 'package.json'), 'utf8')).name
  } catch {
    return undefined
  }
}
/** Another repository or package inside the project, such as a clone of Kulfi UI. Its files are not the project's. */
const foreign = (dir: string) => existsSync(join(dir, '.git')) || nameIn(dir) !== undefined

/** Files below a folder, as paths relative to it. */
export function files(dir: string, test: RegExp, depth = 6, under = ''): string[] {
  if (depth < 0) return []
  return readdirSync(join(dir, under), { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => {
      const path = under ? `${under}/${e.name}` : e.name
      if (e.isDirectory())
        return SKIP.test(e.name) || foreign(join(dir, path)) ? [] : files(dir, test, depth - 1, path)
      // A link can lead out of the project, or nowhere.
      return e.isFile() && test.test(e.name) ? [path] : []
    })
}

/**
 * Whole pages that belong to the project. Fragments and server templates stay out: a path between two
 * files is not an address on their site. So do pages Vite does not build, such as a saved email.
 */
export function pagesIn(dir: string, kind: Kind): string[] {
  return files(dir, /\.html$/).filter((f) => {
    const text = readFileSync(join(dir, f), 'utf8')
    if (!/<head\b/i.test(text) || /\{%|<%|<\?php|%sveltekit|^---\r?\n/.test(text)) return false
    return kind !== 'vite' || f === 'index.html' || /<script[^>]*type=["']?module/i.test(text)
  })
}

/** Tailwind as a whole, or in pieces: `tailwindcss/theme.css` and `tailwindcss/utilities.css`. */
const TAILWIND = /@import\s+(?:url\()?["']tailwindcss(?:\/[\w.-]+)?["']/
/** Comments do not count. Kulfi UI's own base.css shows the import in one. */
const hasTailwind = (css: string) => TAILWIND.test(css.replace(/\/\*[\s\S]*?\*\//g, ''))

export function detect(dir: string): Project | null {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return null
  const read = (p: string) => readFileSync(join(dir, p), 'utf8')
  const pkg = existsSync(join(dir, 'package.json')) ? parse(read('package.json')) : null
  const deps: Record<string, string> = { ...pkg?.dependencies, ...pkg?.devDependencies }
  // The top of a monorepo holds apps. It is not one.
  const top = pkg?.workspaces || existsSync(join(dir, 'pnpm-workspace.yaml'))
  if (top && !deps.next && !deps.astro && !deps.vite) return null
  const kind: Kind | null = deps.next
    ? 'next'
    : deps.astro
      ? 'astro'
      : deps.vite
        ? 'vite'
        : pagesIn(dir, 'html').length
          ? 'html'
          : null
  if (!kind) return null
  const sheets = files(dir, /\.css$/).filter((f) => hasTailwind(read(f)))
  const css = sheets.find((f) => /^(src|app)\//.test(f)) ?? sheets[0] ?? null
  // In a monorepo the lockfile lies further up.
  const lock = (f: string) => {
    for (let at = dir; ; at = dirname(at)) {
      if (existsSync(join(at, f))) return true
      const end = ['.git', 'package-lock.json'].some((x) => existsSync(join(at, x)))
      if (end || dirname(at) === at) return false
    }
  }
  const manager = lock('pnpm-lock.yaml')
    ? 'pnpm'
    : lock('yarn.lock')
      ? 'yarn'
      : lock('bun.lock') || lock('bun.lockb')
        ? 'bun'
        : 'npm'
  return {
    dir,
    kind,
    react: Boolean(deps.react),
    css,
    oldTailwind: !css && /^\D*[0-3]\./.test(deps.tailwindcss ?? ''),
    pkg,
    src: existsSync(join(dir, 'src')),
    install: `${manager} install`,
    run: `${manager} run check-design`,
  }
}
