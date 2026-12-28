import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export type Kind = 'vite' | 'next' | 'astro' | 'html'

export interface Project {
  dir: string
  kind: Kind
  react: boolean
  /** The CSS file that brings in Tailwind 4, or null when there is none. */
  css: string | null
  /** Tailwind 3 or older, which Keyline's utilities do not work with. */
  oldTailwind: boolean
  pkg: Record<string, unknown> | null
  src: boolean
  install: string
  run: string
}

const SKIP = /^(node_modules|dist|build|out|coverage|public|vendor)$|^\./

const nameIn = (dir: string) => {
  try {
    return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name
  } catch {
    return undefined
  }
}
/** Another repository inside the project, such as a clone of Keyline itself. Its files are not the project's. */
const foreign = (dir: string) => existsSync(join(dir, '.git')) || nameIn(dir) === 'keyline'

/** Files below a folder, as paths relative to it. */
export function files(dir: string, test: RegExp, depth = 6, under = ''): string[] {
  if (depth < 0) return []
  return readdirSync(join(dir, under), { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => {
      const path = under ? `${under}/${e.name}` : e.name
      if (e.isDirectory())
        return SKIP.test(e.name) || foreign(join(dir, path)) ? [] : files(dir, test, depth - 1, path)
      return test.test(e.name) ? [path] : []
    })
}

const TAILWIND = /@import\s+(?:url\()?["']tailwindcss["']/

export function detect(dir: string): Project | null {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return null
  const read = (p: string) => readFileSync(join(dir, p), 'utf8')
  const pkg = existsSync(join(dir, 'package.json')) ? JSON.parse(read('package.json')) : null
  const deps: Record<string, string> = { ...pkg?.dependencies, ...pkg?.devDependencies }
  const kind: Kind | null = deps.next
    ? 'next'
    : deps.astro
      ? 'astro'
      : deps.vite
        ? 'vite'
        : files(dir, /\.html$/).length
          ? 'html'
          : null
  if (!kind) return null
  const sheets = files(dir, /\.css$/).filter((f) => TAILWIND.test(read(f)))
  const css = sheets.find((f) => /^(src|app)\//.test(f)) ?? sheets[0] ?? null
  const lock = (f: string) => existsSync(join(dir, f))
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
