import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { designHead } from '../../tokens/src/design-file.ts'
import { themes } from '../../tokens/src/themes.ts'
import type { Data, Part, Project, Recipe } from './data.ts'

const list = (s: string | undefined) =>
  (s ?? '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean)

/** Reads pages.md: one `##` per kind of page, with a `Words:` and a `Look for:` line. */
export function readRecipes(md: string): Recipe[] {
  return md
    .split(/^## /m)
    .slice(1)
    .map((s) => {
      const [title = '', ...rest] = s.split('\n')
      const body = rest.join('\n').trim()
      return {
        title: title.trim(),
        words: list(/^Words: (.*)$/m.exec(body)?.[1]),
        lookFor: list(/^Look for: (.*)$/m.exec(body)?.[1]),
        body: body.replace(/^(?:Words|Look for): .*\n+/gm, ''),
      }
    })
}

const DOCS = 'https://raw.githubusercontent.com/MehulKumars/kulfi-ui/main/docs'

/**
 * Reads the table in docs/recipes.md and the file behind each row. The prompt at the end of a recipe
 * is for the owner to paste, so an agent does not get it.
 */
export function readProjects(
  index: string,
  read: (file: string) => string,
  themes: string[],
  parts: string[],
): Project[] {
  const rows = index.matchAll(/^\| \[(.+?)\]\(recipes\/(.+?\.md)\) \| (.+?) \| (.+?) \| (.+?) \|$/gm)
  return [...rows].map(([, title = '', file = '', asked, theme = '', start = '']) => {
    const body = read(file)
      .replace(/^# .*\n+/, '')
      .replace(/^## Prompt\n[\s\S]*/m, '')
      .trim()
    // What stands under "Leave out" is named so that nobody uses it.
    const used = body.replace(/^## Leave out\n[\s\S]*?(?=^## )/m, '').replace(/```[\s\S]*?```/g, '')
    const named = [start, ...used.matchAll(/`[a-z][a-z0-9-]*`/g)].map((m) => String(m).replaceAll('`', ''))
    return {
      title,
      words: list(asked),
      theme: themes.find((t) => t === theme.toLowerCase()) ?? '',
      start: parts.find((p) => `\`${p}\`` === start) ?? '',
      parts: [...new Set(named)].filter((n) => parts.includes(n)),
      body: body
        .replaceAll('](../', `](${DOCS}/`)
        .replace(/\]\((?!https?:)([\w-]+\.md)/g, `](${DOCS}/recipes/$1`),
    }
  })
}

export function load(root: string): Data {
  const read = (p: string) => readFileSync(join(root, p), 'utf8')
  const dist = 'packages/tokens/dist'
  const parts = JSON.parse(read('catalog.json')).parts as Part[]
  const items = JSON.parse(read('registry.json')).items as { name: string; dependencies?: string[] }[]
  const paths = parts.flatMap((p) => [
    p.source,
    ...(p.files ?? []).map((f) => `registry/${f}`),
    ...(p.demo ? [p.demo] : []),
  ])
  return {
    themes: themes.map((t) => {
      const flat = JSON.parse(read(`${dist}/native/${t.id}.json`))
      return {
        id: t.id,
        title: t.title,
        look: t.look,
        goodFor: t.goodFor,
        notFor: t.notFor,
        leads: t.leads,
        fonts: items.find((i) => i.name === `theme-${t.id}`)?.dependencies ?? [],
        light: flat.light,
        dark: flat.dark,
        px: flat.px,
        css: read(`${dist}/css/${t.id}.css`),
        head: designHead(t),
      }
    }),
    projects: readProjects(
      read('docs/recipes.md'),
      (file) => read(`docs/recipes/${file}`),
      themes.map((t) => t.id),
      parts.map((p) => p.name),
    ),
    recipes: readRecipes(read('skills/kulfi-ui/references/pages.md')),
    design: read('DESIGN.md').replace(/^---\n[\s\S]*?\n---\n+/, ''),
    parts,
    files: Object.fromEntries([...new Set(paths)].sort().map((p) => [p, read(p)])),
  }
}
