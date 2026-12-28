/**
 * A small markdown reader for our own guides: headings, paragraphs, lists, tables, code,
 * quotes, links, bold and inline code. Our files use nothing else, so nothing else is here.
 */
export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'strong'; parts: Inline[] }
  | { kind: 'link'; href: string; parts: Inline[] }

export type Block =
  | { kind: 'heading'; level: number; id: string; text: string; parts: Inline[] }
  | { kind: 'text'; parts: Inline[] }
  | { kind: 'quote'; parts: Inline[] }
  | { kind: 'list'; ordered: boolean; items: { parts: Inline[]; code: { lang: string; code: string }[] }[] }
  | { kind: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'rule' }

export const plain = (parts: Inline[]): string =>
  parts.map((p) => ('text' in p ? p.text : plain(p.parts))).join('')

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')

export function inline(text: string): Inline[] {
  const out: Inline[] = []
  const rule = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  for (const m of text.matchAll(rule)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) })
    if (m[1] !== undefined) out.push({ kind: 'code', text: m[1] })
    else if (m[2] !== undefined) out.push({ kind: 'strong', parts: inline(m[2]) })
    else out.push({ kind: 'link', href: m[4] as string, parts: inline(m[3] as string) })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => inline(c.trim().replaceAll('\\|', '|')))

export function parse(source: string): Block[] {
  const lines = source
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
  const blocks: Block[] = []
  const ITEM = /^(\s*)(?:[-*]|(\d+)\.)\s+(.*)$/
  const fence = (from: number, indent: number) => {
    const lang = (lines[from] as string).trim().slice(3)
    let end = from + 1
    while (end < lines.length && !(lines[end] as string).trim().startsWith('```')) end++
    const code = lines
      .slice(from + 1, end)
      .map((l) => l.slice(Math.min(indent, l.length - l.trimStart().length)))
      .join('\n')
    return { lang, code, next: end + 1 }
  }

  for (let i = 0; i < lines.length; ) {
    const line = lines[i] as string
    if (!line.trim()) i++
    else if (line.startsWith('```')) {
      const { lang, code, next } = fence(i, 0)
      blocks.push({ kind: 'code', lang, code })
      i = next
    } else if (/^#{1,6}\s/.test(line)) {
      const [, marks, text] = line.match(/^(#+)\s+(.*)$/) as RegExpMatchArray
      const parts = inline(text as string)
      const words = plain(parts)
      blocks.push({ kind: 'heading', level: (marks as string).length, id: slug(words), text: words, parts })
      i++
    } else if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push({ kind: 'rule' })
      i++
    } else if (line.trim().startsWith('|') && /^\|?[\s:|-]+$/.test(lines[i + 1] ?? '')) {
      const head = cells(line)
      const rows: Inline[][][] = []
      for (i += 2; i < lines.length && (lines[i] as string).trim().startsWith('|'); i++)
        rows.push(cells(lines[i] as string))
      blocks.push({ kind: 'table', head, rows })
    } else if (line.startsWith('>')) {
      const text: string[] = []
      for (; i < lines.length && (lines[i] as string).startsWith('>'); i++)
        text.push((lines[i] as string).replace(/^>\s?/, ''))
      blocks.push({ kind: 'quote', parts: inline(text.join(' ')) })
    } else if (ITEM.test(line)) {
      const list: Block & { kind: 'list' } = { kind: 'list', ordered: /^\s*\d/.test(line), items: [] }
      while (i < lines.length) {
        const now = lines[i] as string
        const item = now.match(ITEM)
        const last = list.items.at(-1)
        if (item) {
          list.items.push({ parts: inline(item[3] as string), code: [] })
          i++
        } else if (last && /^\s+```/.test(now)) {
          const { lang, code, next } = fence(i, now.length - now.trimStart().length)
          last.code.push({ lang, code })
          i = next
        } else if (last && /^\s+\S/.test(now)) {
          last.parts.push(...inline(` ${now.trim()}`))
          i++
        } else if (!now.trim() && /^(\s+\S|\s*(?:[-*]|\d+\.)\s)/.test(lines[i + 1] ?? '')) i++
        else break
      }
      blocks.push(list)
    } else {
      const text: string[] = []
      for (
        ;
        i < lines.length &&
        (lines[i] as string).trim() &&
        !/^(#{1,6}\s|```|>|\|)/.test(lines[i] as string) &&
        !(text.length && ITEM.test(lines[i] as string));
        i++
      )
        text.push((lines[i] as string).trim())
      blocks.push({ kind: 'text', parts: inline(text.join(' ')) })
    }
  }
  return blocks
}
