/**
 * A small, forgiving reader for JSX, HTML, Astro, Vue and Svelte. It is not a compiler: it finds tags,
 * their attributes, the text people will read, and quoted strings. That is enough for design rules and
 * keeps the checker free of dependencies.
 */
export interface Attr {
  name: string
  /** Text inside the quotes or braces. Empty for `<input disabled>`. */
  value: string
  kind: 'text' | 'code' | 'bare'
  pos: number
}

export interface Text {
  text: string
  pos: number
}

export interface El {
  name: string
  pos: number
  attrs: Attr[]
  /** Has `{...props}`, so an attribute may arrive from outside. */
  spread: boolean
  parent: El | null
  /** Set when this tag is written inside an attribute, as in render={<Button />}. */
  host: El | null
  children: El[]
  texts: Text[]
  /** Everything a person would read inside, in order. */
  order: (El | Text)[]
  /** Contains `{something}` whose value we cannot know. */
  dynamic: boolean
  /** Written inside a .map(), so it repeats. */
  repeated: boolean
  /** For `{on ? <A /> : <B />}`: which expression it is in, and which side of the colon. */
  side: { at: number; n: number } | null
}

export interface Doc {
  /** Source with comments blanked out. Same length, same lines. */
  code: string
  elements: El[]
  strings: Text[]
}

const VOID = new Set(
  'area base br col embed hr img input link meta param source track wbr path circle rect line polyline polygon ellipse stop use'.split(
    ' ',
  ),
)
const INLINE = /^\/?(?:b|strong|em|i|span|a|br|svg|kbd|code|small|sup|sub|mark|time|abbr)$/
const blank = (s: string) => s.replace(/[^\n]/g, ' ')

export function stripComments(src: string, markup: boolean): string {
  // "image/*" and "@/*" are strings, not the start of a comment.
  let out = src.replace(/<!--[\s\S]*?-->/g, blank).replace(/(?<![\w"'`*@/])\/\*[\s\S]*?\*\//g, blank)
  if (!markup)
    out = out.replace(/(^|[\s;{}(),])\/\/[^\n]*/g, (m, lead: string) => lead + blank(m.slice(lead.length)))
  return out
}

/** An apostrophe inside a word is not the start of a string. */
const opensString = (s: string, i: number) => {
  const c = s[i]
  if (c === '"' || c === '`') return true
  return c === "'" && !/[\p{L}\p{N}]/u.test(s[i - 1] ?? '')
}

/** Index just past the closing quote, or -1. */
function skipString(s: string, i: number, to: number): number {
  const q = s[i]
  for (let j = i + 1; j < to; j++) {
    const c = s[j]
    if (c === '\\') j++
    else if (c === q) return j + 1
    else if (c === '\n' && q === "'") return -1
  }
  return -1
}

/** Index just past the brace that closes the one at `i`. */
function skipBraces(s: string, i: number, to: number): number {
  let depth = 0
  for (let j = i; j < to; j++) {
    if (opensString(s, j)) {
      const end = skipString(s, j, to)
      if (end > 0) {
        j = end - 1
        continue
      }
    }
    if (s[j] === '{') depth++
    else if (s[j] === '}' && --depth === 0) return j + 1
  }
  return to
}

export function stringsIn(s: string, from = 0, to = s.length): Text[] {
  const out: Text[] = []
  for (let i = from; i < to; i++) {
    if (!opensString(s, i)) continue
    const end = skipString(s, i, to)
    if (end < 0) continue
    out.push({ text: s.slice(i + 1, end - 1), pos: i + 1 })
    // A template can hold more strings: `a ${on ? 'b' : 'c'}`.
    if (s[i] === '`' && s.slice(i, end).includes('${')) out.push(...stringsIn(s, i + 1, end - 1))
    i = end - 1
  }
  return out
}

const NAMED: Record<string, string> = {
  rarr: '→',
  larr: '←',
  raquo: '»',
  rsaquo: '›',
  middot: '·',
  bull: '•',
  nbsp: ' ',
  amp: '&',
  hellip: '…',
}
const decode = (s: string) =>
  s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e: string) => {
    if (e[0] !== '#') return NAMED[e] ?? m
    const n = /^#x/i.test(e) ? Number.parseInt(e.slice(2), 16) : Number(e.slice(1))
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m
  })

interface Frame {
  el: El
  depth: number
  expr: string
  exprAt: number
}

function readTags(s: string, from: number, to: number, elements: El[], outer: El | null, host: El | null) {
  const stack: Frame[] = []
  let last = from

  const flush = (end: number) => {
    const f = stack.at(-1)
    if (!f) return
    let start = f.depth === 0 ? last : -1
    const push = (a: number, b: number) => {
      const raw = s.slice(a, b)
      if (!raw.trim()) return
      const t = { text: decode(raw).replace(/\s+/g, ' ').trim(), pos: a + raw.search(/\S/) }
      f.el.texts.push(t)
      f.el.order.push(t)
    }
    let codeFrom = f.depth > 0 ? last : -1
    for (let i = last; i < end; i++) {
      if (f.depth > 0 && opensString(s, i)) {
        const e = skipString(s, i, end)
        if (e > 0) {
          i = e - 1
          continue
        }
      }
      if (s[i] === '{') {
        if (f.depth++ === 0) {
          push(start, i)
          start = -1
          codeFrom = i + 1
          f.expr = ''
          f.exprAt = i
        }
      } else if (s[i] === '}' && f.depth > 0 && --f.depth === 0) {
        const code = s.slice(codeFrom, i)
        const literal = code.trim().match(/^(['"`])([\s\S]*)\1$/)
        if (literal && !literal[2]?.includes('${'))
          push(codeFrom + code.indexOf(literal[1] as string) + 1, i - 1)
        else if ((f.expr + code).trim()) f.el.dynamic = true
        f.expr = ''
        codeFrom = -1
        start = i + 1
      }
    }
    if (f.depth > 0) f.expr += s.slice(codeFrom, end)
    else if (start >= 0) push(start, end)
  }

  for (let i = from; i < to; i++) {
    if (s[i] !== '<') continue
    const m = /^<(\/?)([A-Za-z][\w.:-]*)?(?=[\s/>])/.exec(s.slice(i, i + 80))
    if (!m) continue
    const close = m[1] === '/'
    const name = m[2] ?? ''
    if (!name && !/^<\/?>/.test(s.slice(i, i + 3))) continue
    // `useState<Foo>` is a type, `Save<br/>` is a tag.
    if (
      /[\w$]/.test(s[i - 1] ?? '') &&
      !close &&
      !INLINE.test(name) &&
      !(stack.length && stack.at(-1)?.depth === 0 && /^[a-z]/.test(name))
    )
      continue
    if (close) {
      const at = stack.findLastIndex((f) => f.el.name === name)
      if (at < 0) continue
      flush(i)
      stack.length = at
      last = s.indexOf('>', i) + 1 || to
      i = last - 1
      continue
    }

    const el: El = {
      name,
      pos: i,
      attrs: [],
      spread: false,
      parent: stack.at(-1)?.el ?? outer,
      host: stack.length ? null : host,
      children: [],
      texts: [],
      order: [],
      dynamic: false,
      repeated: false,
      side: null,
    }
    const nested: [number, number][] = []
    let j = i + m[0].length
    let selfClosed = false
    let closed = false
    while (j < to) {
      const c = s[j] as string
      if (/\s/.test(c)) j++
      else if (c === '>') {
        j++
        closed = true
        break
      } else if (c === '/') {
        selfClosed = s[j + 1] === '>'
        j++
      } else if (c === '{') {
        const e = skipBraces(s, j, to)
        el.spread = true
        j = e
      } else {
        const n = /^[^\s=/>{}"']+/.exec(s.slice(j, j + 200))
        if (!n) {
          j++
          continue
        }
        const pos = j
        j += n[0].length
        const eq = /^\s*=\s*/.exec(s.slice(j, j + 40))
        if (!eq) {
          el.attrs.push({ name: n[0], value: '', kind: 'bare', pos })
          continue
        }
        j += eq[0].length
        const q = s[j]
        if (q === '"' || q === "'") {
          const e = s.indexOf(q, j + 1)
          const end = e < 0 ? to : e
          el.attrs.push({ name: n[0], value: s.slice(j + 1, end), kind: 'text', pos: j + 1 })
          j = end + 1
        } else if (q === '{' || q === '`') {
          const e = q === '{' ? skipBraces(s, j, to) : skipString(s, j, to)
          const end = e < 0 ? to : e
          el.attrs.push({ name: n[0], value: s.slice(j + 1, end - 1), kind: 'code', pos: j + 1 })
          if (q === '{') nested.push([j + 1, end - 1])
          j = end
        } else {
          const v = /^[^\s>]*/.exec(s.slice(j, j + 2000)) as RegExpExecArray
          el.attrs.push({ name: n[0], value: v[0], kind: 'text', pos: j })
          j += v[0].length
        }
      }
    }
    if (!closed) continue
    // `<T extends object>(props: T) =>` is a type parameter.
    if (/^[A-Z]$/.test(name) || el.attrs.some((a) => a.name === 'extends')) continue

    flush(i)
    const f = stack.at(-1)
    if (f) {
      el.repeated = f.depth > 0 && /\.map\(/.test(f.expr)
      if (f.depth > 0) el.side = { at: f.exprAt, n: f.expr.match(/[\s)]:\s/g)?.length ?? 0 }
      f.el.children.push(el)
      f.el.order.push(el)
    }
    elements.push(el)
    for (const [a, b] of nested) readTags(s, a, b, elements, el, el)
    last = j
    i = j - 1
    if (!selfClosed && !VOID.has(name)) stack.push({ el, depth: 0, expr: '', exprAt: 0 })
  }
  flush(to)
}

export function read(src: string, markup: boolean): Doc {
  const code = stripComments(src, markup)
  // Script and style blocks hold no tags. Astro front matter is code too.
  const tags = markup
    ? code
        .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (_, a, _n, b, c) => a + blank(b) + c)
        .replace(/^---\n[\s\S]*?\n---/, blank)
    : code
  const elements: El[] = []
  readTags(tags, 0, tags.length, elements, null, null)
  elements.sort((a, b) => a.pos - b.pos)
  return { code, elements, strings: stringsIn(code) }
}

export const attr = (el: El, ...names: string[]) => el.attrs.find((a) => names.includes(a.name))
export const has = (el: El, ...names: string[]) => attr(el, ...names) !== undefined

/** Every class written on the element, including the ones inside cn() and conditions. */
export function classes(el: El): string {
  return el.attrs
    .filter((a) => /^:?(class|className|class:list)$/.test(a.name))
    .map((a) =>
      a.kind === 'code' || a.name.startsWith(':')
        ? stringsIn(a.value)
            .map((s) => s.text)
            .join(' ')
        : a.value,
    )
    .join(' ')
}

export function textOf(el: El): string {
  return el.order
    .map((x) => ('name' in x ? textOf(x) : x.text))
    .filter(Boolean)
    .join(' ')
}

export const within = (el: El, test: (e: El) => boolean): El | null => {
  for (let p = el.parent; p; p = p.parent) if (test(p)) return p
  return null
}

/** True when the two can never be on screen together: other sides of a condition, or other returns. */
export function apart(a: El, b: El): boolean {
  const path = (e: El) => {
    const up = [e]
    for (let p = e.parent; p; p = p.parent) up.push(p)
    return up
  }
  const [pa, pb] = [path(a), path(b)]
  if (pa.at(-1) !== pb.at(-1)) return true
  return pa.some((x) => pb.some((y) => x.side && y.side && x.side.at === y.side.at && x.side.n !== y.side.n))
}
