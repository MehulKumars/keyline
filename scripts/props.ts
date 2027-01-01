/**
 * One short line of props for each component a part exports, read from the source text, so that
 * agents need not open it. It only prints what it is sure of: a component whose props it cannot
 * follow is left out. `className`, `children` and what the element or Base UI part takes are not listed.
 */
const OPEN = '{([<'
const CLOSE = '})]>'
const QUIET = new Set(['className', 'children'])

/** Index of the bracket that closes the one at `at`, or -1. Skips strings and the `>` of `=>`. */
function closing(code: string, at: number): number {
  let depth = 0
  for (let i = at; i < code.length; i++) {
    const c = code[i] as string
    if (c === "'" || c === '"' || c === '`') {
      const end = code.indexOf(c, i + 1)
      // A lone apostrophe in text is not a string.
      if (end > 0 && (c === '`' || !code.slice(i, end).includes('\n'))) i = end
    } else if (OPEN.includes(c)) depth++
    else if (CLOSE.includes(c) && !(c === '>' && code[i - 1] === '=') && --depth === 0) return i
  }
  return -1
}

/** Splits at the separators that are not inside brackets or strings. */
function split(text: string, separators: string): string[] {
  const out: string[] = []
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string
    if (c === "'" || c === '"') {
      const end = text.indexOf(c, i + 1)
      if (end > 0) i = end
    } else if (OPEN.includes(c)) {
      const end = closing(text, i)
      if (end > 0) i = end
    } else if (separators.includes(c)) {
      out.push(text.slice(start, i))
      start = i + 1
    }
  }
  out.push(text.slice(start))
  return out.map((s) => s.trim()).filter(Boolean)
}

const braces = (t: string) => t.startsWith('{') && closing(t, 0) === t.length - 1

function clean(source: string) {
  return (
    source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/[^\n]*/g, '$1')
      // A union written over several lines is one type.
      .replace(/\n\s*([|&])/g, ' $1')
      .replace(/([:=|&])\s*\n\s*(?=['{A-Z(])/g, '$1 ')
  )
}

/** \`load\` gives the source behind an \`@/\` import, so a props type from a neighbouring file is followed. */
export function props(source: string, load: (path: string) => string = () => ''): string[] {
  const code = clean(source)
  const imported = [...code.matchAll(/from '@\/([^']+)'/g)].map((m) => clean(load(m[1] as string)))
  // The file's own types come last, so they win.
  const all = [...imported, code].join('\n')

  /** Local types: their own body and what they build on. */
  const types = new Map<string, string[]>()
  for (const m of all.matchAll(
    /^(?:export )?interface (\w+)(?:<[^\n{]*>)?(?:\s+extends\s+([^{]+?))?\s*\{/gm,
  )) {
    const at = m.index + m[0].length - 1
    const end = closing(all, at)
    if (end > 0) types.set(m[1] as string, [...split(m[2] ?? '', ','), all.slice(at, end + 1)])
  }
  for (const m of all.matchAll(/^(?:export )?type (\w+)(?:<[^\n=]*>)?\s*=\s*/gm)) {
    const rest = all.slice(m.index + m[0].length)
    const end = rest.startsWith('{') ? closing(rest, 0) + 1 : rest.indexOf('\n')
    const body = rest.slice(0, end > 0 ? end : rest.length).trim()
    types.set(m[1] as string, split(body, '&'))
  }

  const variants = new Map<string, string[]>()
  for (const m of all.matchAll(/\bconst (\w+) =\s+cva\(/g)) {
    const at = m.index + m[0].length - 1
    const call = all.slice(at, closing(all, at) + 1)
    const from = /\bvariants:\s*\{/.exec(call)
    if (!from) continue
    const open = from.index + from[0].length - 1
    const body = call.slice(open + 1, closing(call, open))
    variants.set(
      m[1] as string,
      split(body, ',').flatMap((entry) => {
        const [, name, object] = /^(\w+):\s*(\{[\s\S]*\})$/.exec(entry) ?? []
        if (!name || !object) return []
        const keys = split(object.slice(1, -1), ',').map((v) => /^'?([\w-]+)'?\s*:/.exec(v)?.[1])
        if (keys.some((k) => !k)) return []
        const bools = keys.every((k) => k === 'true' || k === 'false')
        return [bools ? `${name}?` : `${name}?: ${keys.map((k) => `'${k}'`).join('|')}`]
      }),
    )
  }

  /** The members of `{ … }`, each written short. */
  function members(body: string, deep: number): string[] {
    return split(body.slice(1, -1), ';,\n').flatMap((m) => {
      const [, name, optional = '', rest = ''] =
        /^(?:readonly )?'?([\w-]+)'?(\?)?\s*([:(<][\s\S]*)$/.exec(m) ?? []
      if (!name || QUIET.has(name)) return []
      const type = rest.startsWith(':') ? short(rest.slice(1).trim(), deep) : ''
      return [`${name}${optional}${type ? `: ${type}` : ''}`]
    })
  }

  /** A type, when saying it helps: choices and the shape of objects. Otherwise the name is enough. */
  function short(type: string, deep: number): string {
    if (/^'[^']*'(\s*\|\s*'[^']*')*$/.test(type.replace(/^\|\s*/, '')))
      return type.replace(/^\|\s*/, '').replace(/\s*\|\s*/g, '|')
    const list =
      /^(?:readonly )?(.+)\[\]$/.exec(type)?.[1] ?? /^(?:Array|ReadonlyArray)<([\s\S]+)>$/.exec(type)?.[1]
    if (list) {
      const inner = short(list, deep)
      if (inner) return inner.includes('|') && !inner.startsWith('{') ? `(${inner})[]` : `${inner}[]`
      return /^(string|number)$/.test(list) ? `${list}[]` : ''
    }
    if (deep > 1) return ''
    if (braces(type)) return `{${members(type, deep + 1).join(', ')}}`
    const local = types.get(type)
    if (!local) return ''
    if (local.length === 1 && !braces(local[0] as string)) return short(local[0] as string, deep)
    return local.every(braces) ? `{${local.flatMap((b) => members(b, deep + 1)).join(', ')}}` : ''
  }

  /** Everything a props type takes, or null when a piece of it cannot be followed. */
  function resolve(type: string, seen = new Set<string>()): string[] | null {
    const out: string[] = []
    for (const piece of split(type, '&')) {
      let found: string[] | null = []
      const element = /^(?:useRender\.)?ComponentProps(?:WithRef|WithoutRef)?<([\s\S]+)>$/.exec(piece)?.[1]
      const wrapped = /^(Omit|Pick)<([\s\S]+)>$/.exec(piece)
      const variant = /^VariantProps<typeof (\w+)>$/.exec(piece)?.[1]
      if (braces(piece)) found = members(piece, 0)
      else if (variant) found = variants.get(variant) ?? null
      else if (element) {
        const of = /^typeof (\w+)/.exec(element)?.[1]
        found = of ? [`+ ${of} props`] : []
        if (piece.startsWith('useRender')) found = ['render?']
      } else if (wrapped) {
        const [base = '', keys = ''] = split(wrapped[2] as string, ',')
        const named = [...keys.matchAll(/'([\w-]+)'/g)].map((k) => k[1] as string)
        const inner = resolve(base, seen)
        const has = (p: string) => named.includes(p.split(/[?:]/)[0] as string)
        found = inner?.filter((p) => (wrapped[1] === 'Omit' ? !has(p) : has(p))) ?? null
        // Picking from a type that is not here: the picked names are still certain.
        if (wrapped[1] === 'Pick' && !found?.length) found = named.filter((n) => !QUIET.has(n))
      } else if (/^[A-Z]\w*(\.\w+)+(<[\s\S]*>)?$/.test(piece))
        found = [] // a Base UI or React type
      else {
        const name = /^(\w+)(<[\s\S]*>)?$/.exec(piece)?.[1] ?? ''
        const local = seen.has(name) ? null : types.get(name)
        if (!local) return null
        seen.add(name)
        for (const part of local) {
          const inner = resolve(part, seen)
          if (!inner) return null
          found.push(...inner)
        }
      }
      if (!found) return null
      out.push(...found)
    }
    return [...new Set(out)]
  }

  const lines: string[] = []
  for (const m of code.matchAll(/^export (?:default )?function ([A-Z]\w*)/gm)) {
    let at = m.index + m[0].length
    if (code[at] === '<') at = closing(code, at) + 1
    if (code[at] !== '(') continue
    const [first] = split(code.slice(at + 1, closing(code, at)), ',')
    if (!first) continue
    // `{ a, b }: Type` or `props: Type`.
    const skip = first.startsWith('{') ? closing(first, 0) + 1 : first.search(/[?:]/)
    const type = /^\??\s*:\s*([\s\S]+)$/.exec(first.slice(skip).trim())?.[1]
    const found = type ? resolve(type.trim()) : null
    if (found?.length) lines.push(`${m[1]}: ${found.join(', ')}`)
  }
  return lines
}
