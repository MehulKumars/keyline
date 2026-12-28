import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { themes } from '../../tokens/src/themes.ts'
import type { Data, Part, Recipe } from './data.ts'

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
      }
    }),
    recipes: readRecipes(read('skills/keyline/references/pages.md')),
    design: read('DESIGN.md').replace(/^---\n[\s\S]*?\n---\n+/, ''),
    parts,
    files: Object.fromEntries([...new Set(paths)].sort().map((p) => [p, read(p)])),
  }
}
