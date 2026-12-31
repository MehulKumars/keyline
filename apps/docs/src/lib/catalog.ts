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
  props?: string
  needs: string[]
  packages: string[]
}

/** The theme and mode a demo was drawn for, if it has one of its own. */
export function drawnFor(part: PartLine, demo: string) {
  const [theme, mode = 'light'] = (part.looks?.[demo] ?? part.looks?.['*'] ?? '').split(' ')
  return theme ? { theme, mode: mode as 'light' | 'dark' } : null
}

export const REPO = 'MehulKumars/kulfi-ui'
export const repoUrl = (path = '') => `https://github.com/${REPO}${path && `/blob/main/${path}`}`
export const addCommand = (name: string) => `npx shadcn@latest add ${REPO}/${name}`

const NOUN: Record<Kind, string> = {
  ui: 'component',
  block: 'section',
  page: 'page',
  motion: 'motion part',
  background: 'background',
  illustration: 'illustration',
  hook: 'hook',
  lib: 'helper',
}
/** Without the full stop, and small at the front unless it is a name like "OTP". */
const clause = (text: string) =>
  text.replace(/\.$/, '').replace(/^[A-Z](?=[a-z]|\s)/, (letter) => letter.toLowerCase())

/** "Button component", "Dashboard page": the title with what kind of thing it is, unless it says so. */
export function nameFor(part: PartLine) {
  const noun = NOUN[part.kind]
  return part.title.toLowerCase().includes(noun) ? part.title : `${part.title} ${noun}`
}

/** What to tell an AI agent to get this part into a project, ready to paste. */
export function promptFor(part: Part) {
  const name = nameFor(part)
  const [use] = part.useWhen
  const [rule] = part.rules ?? []
  const [avoid] = part.avoidWhen
  return [
    `Use the ${name} from Kulfi UI (https://github.com/${REPO}).`,
    `Add it with \`${addCommand(part.name)}\` and import it from the file that lands in the project.`,
    use && `It is for this: ${clause(use)}.`,
    rule ? `Keep to this rule: ${clause(rule)}.` : avoid && `It is not for this: ${clause(avoid)}.`,
  ]
    .filter(Boolean)
    .join(' ')
}

export interface PropLine {
  name: string
  /** Empty when the name says enough. */
  type: string
}

/** Takes "Button: variant?: 'primary'|'ghost', loading?" apart again, one entry for each component. */
export function propsOf(part: Part): { of: string; props: PropLine[] }[] {
  return (part.props ?? '')
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const cut = line.indexOf(': ')
      const found: string[] = ['']
      let depth = 0
      for (const letter of line.slice(cut + 2)) {
        if ('{[(<'.includes(letter)) depth++
        if ('}])>'.includes(letter)) depth--
        if (letter === ',' && depth === 0) found.push('')
        else found[found.length - 1] += letter
      }
      return {
        of: line.slice(0, cut),
        props: found.map((one) => {
          // "+ SelectPrimitive props" stands for all that the thing underneath takes.
          if (one.trim().startsWith('+ '))
            return {
              name: '...',
              type: `everything ${one
                .trim()
                .slice(2)
                .replace(/ props$/, '')} takes`,
            }
          const [name = '', ...type] = one.trim().split(': ')
          return { name, type: type.join(': ').replace(/\|/g, ' | ') }
        }),
      }
    })
}

export const parts = lines
export const partByName = new Map(parts.map((p) => [p.name, p]))

export const KINDS: [Kind, string][] = [
  ['ui', 'Components'],
  ['motion', 'Motion'],
  ['block', 'Sections'],
  ['page', 'Pages'],
  ['background', 'Backgrounds'],
  ['illustration', 'Illustrations'],
  ['hook', 'Hooks'],
  ['lib', 'Helpers'],
]
export const kindTitle = (kind: Kind) => KINDS.find(([k]) => k === kind)?.[1] ?? kind

/**
 * The order a person looks in: what a visitor meets first, then the product, then the odd corners.
 * One list serves every kind. A group that is not here yet comes last, by name.
 */
const GROUPS = [
  'Helpers',
  'Landing pages',
  'Site',
  'Company pages',
  'Company',
  'Shop',
  'Booking',
  'Showcase',
  'App pages',
  'App',
  'App flows',
  'Phone pages',
  'Sign in',
  'Discussion',
  'Learning pages',
  'Learning',
  'Reading',
  'Game',
  'Actions',
  'Forms',
  'Navigation',
  'Overlays',
  'Feedback',
  'Display',
  'Data',
  'Charts',
  'Writing',
  'Media',
  'Assistant',
  'Developer',
  'Phone',
  'Brand',
  'Words and numbers',
  'State changes',
  'Lists',
  'Pictures and pages',
  'Rare moments',
  'Surfaces',
  'Drawn',
  'Empty',
  'System',
  'Good moments',
  'Scenes',
  'Patterns',
]
const place = (group: string) => (GROUPS.indexOf(group) + 1 || GROUPS.length + 1) - 1
const byPlace = (a: string, b: string) => place(a) - place(b) || a.localeCompare(b)

/** Parts by kind, then by group. Empty kinds are left out. */
export const shelves = KINDS.map(([kind, title]) => {
  const list = parts.filter((p) => p.kind === kind)
  const groups = [...new Set(list.map((p) => p.group))].sort(byPlace).map((group) => ({
    group,
    /** Where it is on the parts page. */
    id: `${kind}-${group.toLowerCase().replaceAll(' ', '-')}`,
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
