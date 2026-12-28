'use client'

import { Fragment, type ReactNode } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { CodeBlock } from '@/components/ui/code-block'
import { Prose, type ProseProps } from '@/components/ui/prose'
import { cn } from '@/lib/cn'

type Inline =
  | string
  | { kind: 'strong' | 'em' | 'del'; children: Inline[] }
  | { kind: 'code'; text: string }
  | { kind: 'link'; href: string; title?: string; children: Inline[] }
  | { kind: 'image'; src: string; alt: string; title?: string }
  | { kind: 'break' }

type Align = 'left' | 'center' | 'right' | undefined
type CalloutTone = keyof typeof CALLOUT

export type MarkdownBlock =
  | { kind: 'heading'; level: number; children: Inline[] }
  | { kind: 'paragraph'; children: Inline[] }
  | { kind: 'code'; text: string; lang?: string; filename?: string }
  | { kind: 'quote'; blocks: MarkdownBlock[] }
  | { kind: 'callout'; tone: CalloutTone; blocks: MarkdownBlock[] }
  | { kind: 'list'; ordered: boolean; start: number; loose: boolean; items: ListItem[] }
  | { kind: 'table'; align: Align[]; head: Inline[][]; rows: Inline[][][] }
  | { kind: 'rule' }

interface ListItem {
  /** Set for tasks only. */
  checked?: boolean
  /** Where the item starts in the source, counted from 0. */
  line: number
  blocks: MarkdownBlock[]
}

interface Line {
  text: string
  no: number
}

const CALLOUT = {
  NOTE: { variant: 'info', title: 'Note' },
  TIP: { variant: 'success', title: 'Tip' },
  IMPORTANT: { variant: 'info', title: 'Important' },
  WARNING: { variant: 'warning', title: 'Warning' },
  CAUTION: { variant: 'destructive', title: 'Caution' },
} as const

/** Deeper than this is an attack or an accident, and is shown as plain text. */
const MAX_DEPTH = 8

/**
 * The address if it is safe to follow, otherwise nothing. Only web, mail, phone and same-site addresses pass,
 * so `javascript:` and `data:` never reach the page, however they are spelled.
 */
export function safeUrl(raw: string): string | undefined {
  // Browsers skip control characters inside a scheme, so they go before looking at it.
  const url = raw
    .trim()
    // biome-ignore lint/suspicious/noControlCharactersInRegex: that is the point
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, '')
    .replace(/ /g, '%20')
  const scheme = /^([^/?#:]*):/.exec(url)
  if (!scheme) return url || undefined
  return /^(https?|mailto|tel)$/i.test(scheme[1] as string) ? url : undefined
}

const PUNCTUATION = /[!-/:-@[-`{-~]/
const TARGET = /\(\s*(<[^<>\n]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"([^"]*)")?\s*\)/y
const BARE_URL = /https?:\/\/[^\s<>"'`]+/y

function parseInline(text: string, depth = 0, inLink = false): Inline[] {
  if (depth > MAX_DEPTH) return [text]
  const out: Inline[] = []
  let plain = ''
  let i = 0
  // Once a closing mark was not found, looking again further on cannot succeed. This keeps long junk fast.
  const hopeless = new Set<string>()
  const push = (node: Inline) => {
    if (plain) out.push(plain)
    plain = ''
    out.push(node)
  }

  const closing = (mark: string, size: number, from: number) => {
    for (let j = from; j < text.length; ) {
      const ch = text[j]
      if (ch === '\\') j += 2
      else if (ch === '`') {
        let run = 1
        while (text[j + run] === '`') run++
        const end = text.indexOf('`'.repeat(run), j + run)
        j = end < 0 ? j + run : end + run
      } else if (ch === mark) {
        let run = 1
        while (text[j + run] === mark) run++
        const before = text[j - 1] as string
        const after = text[j + run] ?? ' '
        const fits = size === 1 ? run % 2 === 1 : run >= size
        const wordEnd = mark !== '_' || !/[\p{L}\p{N}]/u.test(after)
        if (fits && j > from && !/\s/.test(before) && wordEnd) return j + run - size
        j += run
      } else j++
    }
    return -1
  }

  const bracketEnd = (from: number) => {
    let open = 1
    for (let j = from; j < text.length; j++) {
      if (text[j] === '\\') j++
      else if (text[j] === '[') open++
      else if (text[j] === ']' && --open === 0) return j
    }
    return -1
  }

  while (i < text.length) {
    const ch = text[i] as string

    if (ch === '\\') {
      const next = text[i + 1]
      if (next === '\n') push({ kind: 'break' })
      else if (next && PUNCTUATION.test(next)) plain += next
      else {
        plain += ch
        i++
        continue
      }
      i += 2
      continue
    }

    if (ch === '\n') {
      if (plain.endsWith('  ')) {
        plain = plain.trimEnd()
        push({ kind: 'break' })
      } else plain += '\n'
      i++
      continue
    }

    if (ch === '`') {
      let run = 1
      while (text[i + run] === '`') run++
      const ticks = '`'.repeat(run)
      let end = hopeless.has(ticks) ? -1 : text.indexOf(ticks, i + run)
      while (end >= 0 && text[end + run] === '`') {
        let past = end
        while (text[past] === '`') past++
        end = text.indexOf(ticks, past)
      }
      if (end < 0) {
        hopeless.add(ticks)
        plain += ticks
        i += run
      } else {
        const code = text.slice(i + run, end).replace(/\n/g, ' ')
        push({
          kind: 'code',
          text: code.length > 2 && code.startsWith(' ') && code.endsWith(' ') ? code.slice(1, -1) : code,
        })
        i = end + run
      }
      continue
    }

    if (ch === '*' || ch === '_' || (ch === '~' && text[i + 1] === '~')) {
      const size = text[i + 1] === ch ? 2 : 1
      const key = ch.repeat(size)
      const next = text[i + size]
      const insideWord = ch === '_' && i > 0 && /[\p{L}\p{N}]/u.test(text[i - 1] as string)
      const end =
        !next || /\s/.test(next) || insideWord || hopeless.has(key) ? -1 : closing(ch, size, i + size)
      if (end < 0) {
        if (next && !/\s/.test(next) && !insideWord) hopeless.add(key)
        plain += key
        i += size
      } else {
        push({
          kind: ch === '~' ? 'del' : size === 2 ? 'strong' : 'em',
          children: parseInline(text.slice(i + size, end), depth + 1, inLink),
        })
        i = end + size
      }
      continue
    }

    const image = ch === '!' && text[i + 1] === '['
    if (image || (ch === '[' && !inLink)) {
      const from = i + (image ? 2 : 1)
      const end = hopeless.has('[') ? -1 : bracketEnd(from)
      if (end < 0) hopeless.add('[')
      TARGET.lastIndex = end + 1
      const target = end < 0 || text[end + 1] !== '(' ? null : TARGET.exec(text)
      if (target) {
        const url = safeUrl((target[1] as string).replace(/^<|>$/g, ''))
        const label = text.slice(from, end)
        if (image) push(url ? { kind: 'image', src: url, alt: label, title: target[2] } : label)
        else {
          const children = parseInline(label, depth + 1, true)
          if (url) push({ kind: 'link', href: url, title: target[2], children })
          else for (const child of children) push(child)
        }
        i = TARGET.lastIndex
        continue
      }
    }

    if (!inLink && (ch === 'h' || ch === '<')) {
      const from = ch === '<' ? i + 1 : i
      BARE_URL.lastIndex = from
      const found = /[\p{L}\p{N}]/u.test(text[i - 1] ?? ' ') ? null : BARE_URL.exec(text)
      if (found && (ch === 'h' || text[from + found[0].length] === '>')) {
        // The full stop or bracket after an address belongs to the sentence.
        let url = found[0]
        if (ch === 'h') {
          while (/[.,;:!?*_~\]]$/.test(url) || (url.endsWith(')') && !url.includes('(')))
            url = url.slice(0, -1)
        }
        push({ kind: 'link', href: url, children: [url.replace(/^https?:\/\//, '')] })
        i = from + url.length + (ch === '<' ? 1 : 0)
        continue
      }
    }

    plain += ch
    i++
  }
  if (plain) out.push(plain)
  return out
}

const indentOf = (text: string) => text.length - text.trimStart().length
const isBlank = (text: string | undefined) => !text?.trim()
/** Tabs count as four spaces, but only where they indent. */
const untab = (text: string) => text.replace(/^[ \t]+/, (space) => space.replace(/\t/g, '    '))

const FENCE = /^ {0,3}(`{3,}|~{3,}) *([^\s`]*) *([^`]*)$/
const HEADING = /^ {0,3}(#{1,6})(?: +(.*))?$/
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])(?: +(.*)|)$/
const isRule = (text: string) => /^([-*_])\1{2,}$/.test(text.replace(/ /g, '')) && indentOf(text) < 4
const isQuote = (text: string) => /^ {0,3}>/.test(text)

function interrupts(text: string) {
  const item = ITEM.exec(text)
  return (
    FENCE.test(text) ||
    HEADING.test(text) ||
    isRule(text) ||
    isQuote(text) ||
    // "1984." at the start of a wrapped line is a year, not a list.
    (item?.[3] !== undefined && (!/\d/.test(item[2] as string) || /^1[.)]$/.test(item[2] as string)))
  )
}

function cells(row: string) {
  const out: string[] = []
  let cell = ''
  const text = row.trim().replace(/^\|/, '')
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\' && text[i + 1] === '|') {
      cell += '|'
      i++
    } else if (text[i] === '|') {
      out.push(cell.trim())
      cell = ''
    } else cell += text[i]
  }
  if (cell.trim()) out.push(cell.trim())
  return out
}

function columns(head: string | undefined, rule: string | undefined): Align[] | null {
  if (!head?.includes('|') || !rule?.includes('-')) return null
  const marks = cells(rule)
  if (!marks.every((m) => /^:?-+:?$/.test(m)) || marks.length !== cells(head).length) return null
  return marks.map((m) =>
    m.endsWith(':') ? (m.startsWith(':') ? 'center' : 'right') : m.startsWith(':') ? 'left' : undefined,
  )
}

function parseBlocks(lines: Line[], depth: number): MarkdownBlock[] {
  const out: MarkdownBlock[] = []
  if (depth > MAX_DEPTH) {
    const text = lines
      .map((l) => l.text)
      .join('\n')
      .trim()
    return text ? [{ kind: 'paragraph', children: [text] }] : []
  }
  const at = (n: number) => lines[n]?.text
  let i = 0
  while (i < lines.length) {
    const text = at(i) as string
    if (isBlank(text)) {
      i++
      continue
    }

    const fence = FENCE.exec(text)
    if (fence) {
      const mark = fence[1] as string
      const indent = indentOf(text)
      const body: string[] = []
      i++
      while (i < lines.length) {
        const line = at(i) as string
        const end = line.trim()
        i++
        if (end.length >= mark.length && end === (mark[0] as string).repeat(end.length)) break
        body.push(line.slice(Math.min(indent, indentOf(line))))
      }
      const info = (fence[3] as string).trim()
      out.push({
        kind: 'code',
        text: body.join('\n'),
        lang: fence[2] || undefined,
        filename:
          /^(?:title|filename)="([^"]*)"/.exec(info)?.[1] || (/^\S+\.\w+$/.test(info) ? info : undefined),
      })
      continue
    }

    const heading = HEADING.exec(text)
    if (heading) {
      let title = (heading[2] ?? '').trim()
      let end = title.length
      while (title[end - 1] === '#') end--
      if (end < title.length && (end === 0 || title[end - 1] === ' ')) title = title.slice(0, end).trim()
      out.push({ kind: 'heading', level: (heading[1] as string).length, children: parseInline(title) })
      i++
      continue
    }

    if (isRule(text)) {
      out.push({ kind: 'rule' })
      i++
      continue
    }

    if (isQuote(text)) {
      const inner: Line[] = []
      while (
        i < lines.length &&
        !isBlank(at(i)) &&
        (isQuote(at(i) as string) || !interrupts(at(i) as string))
      ) {
        inner.push({ text: (at(i) as string).replace(/^ {0,3}> ?/, ''), no: (lines[i] as Line).no })
        i++
      }
      const tone = /^\[!(\w+)\]\s*$/.exec(inner[0]?.text ?? '')?.[1]?.toUpperCase()
      if (tone && Object.hasOwn(CALLOUT, tone)) {
        out.push({
          kind: 'callout',
          tone: tone as CalloutTone,
          blocks: parseBlocks(inner.slice(1), depth + 1),
        })
      } else out.push({ kind: 'quote', blocks: parseBlocks(inner, depth + 1) })
      continue
    }

    const first = ITEM.exec(text)
    if (first) {
      const marker = first[2] as string
      const ordered = /\d/.test(marker)
      const kind = marker.at(-1)
      const items: ListItem[] = []
      let loose = false
      while (i < lines.length) {
        const item = ITEM.exec(at(i) as string)
        if (!item || isRule(at(i) as string) || (item[2] as string).at(-1) !== kind) break
        if (ordered !== /\d/.test(item[2] as string)) break
        const width = (item[1] as string).length + (item[2] as string).length + 1
        const start = lines[i] as Line
        const task = /^\[([ xX])\] +(.*)$/.exec(item[3] ?? '')
        const inner: Line[] = [{ text: task ? (task[2] as string) : (item[3] ?? ''), no: start.no }]
        i++
        while (i < lines.length) {
          const line = at(i) as string
          if (isBlank(line)) {
            let next = i
            while (next < lines.length && isBlank(at(next))) next++
            if (next === lines.length || indentOf(at(next) as string) < Math.min(width, 2)) break
          } else if (
            indentOf(line) < Math.min(width, 2) &&
            (isBlank(at(i - 1)) || interrupts(line) || ITEM.test(line))
          )
            break
          inner.push({ text: line.slice(Math.min(width, indentOf(line))), no: (lines[i] as Line).no })
          i++
        }
        if (inner.some((l, n) => n > 0 && n < inner.length - 1 && isBlank(l.text))) loose = true
        items.push({
          checked: task ? task[1] !== ' ' : undefined,
          line: start.no,
          blocks: parseBlocks(inner, depth + 1),
        })
        let next = i
        while (next < lines.length && isBlank(at(next))) next++
        if (next > i && next < lines.length && ITEM.test(at(next) as string)) {
          loose = true
          i = next
        }
      }
      out.push({ kind: 'list', ordered, start: ordered ? Number.parseInt(marker, 10) : 1, loose, items })
      continue
    }

    const align = columns(text, at(i + 1))
    if (align) {
      const head = cells(text).map((c) => parseInline(c))
      const rows: Inline[][][] = []
      i += 2
      while (i < lines.length && !isBlank(at(i)) && !interrupts(at(i) as string)) {
        const row = cells(at(i) as string)
        rows.push(align.map((_, n) => parseInline(row[n] ?? '')))
        i++
      }
      out.push({ kind: 'table', align, head, rows })
      continue
    }

    const body = [text.trimStart()]
    i++
    while (
      i < lines.length &&
      !isBlank(at(i)) &&
      !interrupts(at(i) as string) &&
      !columns(at(i), at(i + 1))
    ) {
      body.push((at(i) as string).trimStart())
      i++
    }
    out.push({ kind: 'paragraph', children: parseInline(body.join('\n').trimEnd()) })
  }
  return out
}

/** Text to a plain tree. Never throws, whatever is in the text. */
export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  return parseBlocks(
    lines.map((text, no) => ({ text: untab(text), no })),
    0,
  )
}

const plainText = (nodes: Inline[]): string =>
  nodes
    .map((n) => {
      if (typeof n === 'string') return n
      if (n.kind === 'break') return ' '
      if (n.kind === 'image') return n.alt
      return 'text' in n ? n.text : plainText(n.children)
    })
    .join('')

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')

export interface MarkdownProps extends Omit<ProseProps, 'children' | 'onChange'> {
  /** The text as it was typed. Any HTML in it is shown as text, never run. */
  source: string
  /** The highest heading in the text becomes this level, so the page keeps one clear order. */
  topHeading?: 2 | 3 | 4
  /** Gives headings an id that starts with this, so a table of contents can link to them. */
  idPrefix?: string
  /** Makes task boxes work. Called with the whole text after a box was ticked. */
  onSourceChange?: (source: string) => void
  /** Draws highlighted code inside the code block. */
  renderCode?: (code: string, lang: string | undefined) => ReactNode
  /** Shows pictures. Turn off for text from strangers: loading one tells its owner who is reading. */
  images?: boolean
}

/** Turns Markdown into real elements, one by one. There is no HTML string on the way. */
export function Markdown({
  source,
  topHeading = 2,
  idPrefix,
  onSourceChange,
  renderCode,
  images = true,
  className,
  ...props
}: MarkdownProps) {
  const blocks = parseMarkdown(source)
  const highest = Math.min(6, ...blocks.map((b) => (b.kind === 'heading' ? b.level : 6)))
  const used = new Map<string, number>()

  const tick = (line: number, checked: boolean) => {
    const lines = source.replace(/\r\n?/g, '\n').split('\n')
    lines[line] = (lines[line] as string).replace(/\[[ xX]\]/, checked ? '[x]' : '[ ]')
    onSourceChange?.(lines.join('\n'))
  }

  const inlineNode = (node: Inline, i: number): ReactNode => {
    if (typeof node === 'string') return <Fragment key={i}>{node}</Fragment>
    switch (node.kind) {
      case 'strong':
        return <strong key={i}>{inline(node.children)}</strong>
      case 'em':
        return <em key={i}>{inline(node.children)}</em>
      case 'del':
        return <del key={i}>{inline(node.children)}</del>
      case 'code':
        return <code key={i}>{node.text}</code>
      case 'break':
        return <br key={i} />
      case 'link': {
        const away = /^https?:/i.test(node.href) || node.href.startsWith('//')
        return (
          <a
            key={i}
            href={node.href}
            title={node.title}
            rel={away ? 'nofollow noopener noreferrer' : undefined}
          >
            {inline(node.children)}
          </a>
        )
      }
      case 'image':
        return images ? (
          <img
            key={i}
            src={node.src}
            alt={node.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-auto max-w-full"
          />
        ) : (
          <a key={i} href={node.src} rel="nofollow noopener noreferrer">
            {node.alt || 'Picture'}
          </a>
        )
    }
  }
  const inline = (nodes: Inline[]): ReactNode => nodes.map(inlineNode)

  const block = (b: MarkdownBlock, i: number, tight = false): ReactNode => {
    switch (b.kind) {
      case 'heading': {
        const Tag = `h${Math.min(4, b.level - highest + topHeading)}` as 'h2' | 'h3' | 'h4'
        let id: string | undefined
        if (idPrefix) {
          const base = `${idPrefix}${slug(plainText(b.children)) || 'section'}`
          const seen = used.get(base) ?? 0
          used.set(base, seen + 1)
          id = seen ? `${base}-${seen + 1}` : base
        }
        return (
          <Tag key={i} id={id}>
            {inline(b.children)}
          </Tag>
        )
      }
      case 'paragraph': {
        const only = b.children.length === 1 ? b.children[0] : undefined
        if (images && typeof only === 'object' && only.kind === 'image') {
          return (
            <figure key={i}>
              {inline(b.children)}
              {only.title && <figcaption>{only.title}</figcaption>}
            </figure>
          )
        }
        return tight ? <Fragment key={i}>{inline(b.children)}</Fragment> : <p key={i}>{inline(b.children)}</p>
      }
      case 'code':
        return (
          <CodeBlock key={i} code={b.text} filename={b.filename}>
            {renderCode?.(b.text, b.lang)}
          </CodeBlock>
        )
      case 'quote':
        return <blockquote key={i}>{b.blocks.map((x, n) => block(x, n))}</blockquote>
      case 'callout':
        return (
          <Alert key={i} variant={CALLOUT[b.tone].variant}>
            <AlertTitle>{CALLOUT[b.tone].title}</AlertTitle>
            <AlertDescription className="grid gap-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
              {b.blocks.map((x, n) => block(x, n))}
            </AlertDescription>
          </Alert>
        )
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul'
        const tasks = b.items.some((item) => item.checked !== undefined)
        return (
          <Tag
            key={i}
            start={b.ordered && b.start !== 1 ? b.start : undefined}
            className={tasks ? 'contains-task-list' : undefined}
          >
            {b.items.map((item) => {
              const lead = item.blocks[0]
              return (
                <li key={item.line} className={item.checked === undefined ? undefined : 'task-list-item'}>
                  {item.checked !== undefined && (
                    <input
                      type="checkbox"
                      checked={item.checked}
                      disabled={!onSourceChange}
                      readOnly={!onSourceChange}
                      onChange={onSourceChange && ((e) => tick(item.line, e.target.checked))}
                      aria-label={(lead && 'children' in lead && plainText(lead.children)) || 'Task'}
                    />
                  )}
                  {item.blocks.map((x, n) =>
                    block(x, n, !b.loose || (n === 0 && item.checked !== undefined)),
                  )}
                </li>
              )
            })}
          </Tag>
        )
      }
      case 'table':
        return (
          <table key={i}>
            <thead>
              <tr>
                {b.head.map((cell, n) => (
                  <th key={n} scope="col" align={b.align[n]}>
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, n) => (
                    <td key={n} align={b.align[n]}>
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )
      case 'rule':
        return <hr key={i} />
    }
  }

  return (
    <Prose
      data-slot="markdown"
      className={cn('[&_del]:text-muted-foreground [&_em]:[font-synthesis:style]', className)}
      {...props}
    >
      {blocks.map((b, i) => block(b, i))}
    </Prose>
  )
}
