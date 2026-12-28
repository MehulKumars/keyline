import { parts as lines } from 'virtual:parts'

export type Kind = 'ui' | 'motion' | 'background' | 'illustration' | 'block' | 'page' | 'hook' | 'lib'

export interface PartLine {
  name: string
  title: string
  kind: Kind
  group: string
  summary: string
  keywords: string[]
  looks?: Record<string, string>
}

/** One entry of catalog.json, as scripts/build-registry.ts writes it. */
export interface Part extends PartLine {
  useWhen: string[]
  avoidWhen: string[]
  rules?: string[]
  files?: string[]
  source: string
  demo: string | null
  demos: string[]
  exports: string[]
  needs: string[]
  packages: string[]
}

/** The theme and mode a demo was drawn for, if it has one of its own. */
export function drawnFor(part: PartLine, demo: string) {
  const [theme, mode = 'light'] = (part.looks?.[demo] ?? part.looks?.['*'] ?? '').split(' ')
  return theme ? { theme, mode: mode as 'light' | 'dark' } : null
}

export const REPO = 'MehulKumars/keyline'
export const repoUrl = (path = '') => `https://github.com/${REPO}${path && `/blob/main/${path}`}`
export const addCommand = (name: string) => `npx shadcn@latest add ${REPO}/${name}`

export const parts = lines
export const partByName = new Map(parts.map((p) => [p.name, p]))

export const KINDS: [Kind, string][] = [
  ['ui', 'Components'],
  ['block', 'Blocks'],
  ['page', 'Pages'],
  ['motion', 'Motion'],
  ['background', 'Backgrounds'],
  ['illustration', 'Illustrations'],
  ['hook', 'Hooks'],
  ['lib', 'Helpers'],
]
export const kindTitle = (kind: Kind) => KINDS.find(([k]) => k === kind)?.[1] ?? kind

/** Parts by kind, then by group, in the order the catalog has them. Empty kinds are left out. */
export const shelves = KINDS.map(([kind, title]) => {
  const list = parts.filter((p) => p.kind === kind)
  const groups = [...new Set(list.map((p) => p.group))].map((group) => ({
    group,
    parts: list.filter((p) => p.group === group),
  }))
  return { kind, title, count: list.length, groups }
}).filter((s) => s.count > 0)

/** Every word must match somewhere. Names count more than keywords, keywords more than the summary. */
export function search(query: string): PartLine[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return parts
  const score = (p: PartLine) => {
    let total = 0
    for (const w of words) {
      const name = p.title.toLowerCase()
      if (name === w || p.name === w) total += 12
      else if (name.startsWith(w) || p.name.startsWith(w)) total += 8
      else if (name.includes(w) || p.name.includes(w)) total += 5
      else if (p.keywords.some((k) => k.toLowerCase().includes(w))) total += 3
      else if (`${p.group} ${p.summary}`.toLowerCase().includes(w)) total += 1
      else return 0
    }
    return total
  }
  return parts
    .map((p) => [p, score(p)] as const)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([p]) => p)
}

let full: Promise<Part[]> | undefined
/** The whole catalog, loaded when the first part page opens. */
export function loadCatalog() {
  full ??= import('../../../../catalog.json').then((m) => m.default.parts as Part[])
  return full
}
