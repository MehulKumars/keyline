export interface Csv {
  headers: string[]
  rows: string[][]
}

/** The separator that splits the first line into the most columns, outside quotes. */
function separatorOf(text: string) {
  const counts = new Map([
    [',', 0],
    [';', 0],
    ['\t', 0],
  ])
  let quoted = false
  for (const char of text) {
    if (char === '"') quoted = !quoted
    else if (char === '\n' && !quoted) break
    else if (!quoted && counts.has(char)) counts.set(char, (counts.get(char) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ','
}

/** Reads commas, semicolons or tabs, quoted cells, doubled quotes and line breaks inside quotes. */
export function parseCsv(source: string): Csv {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const separator = separatorOf(text)
  const lines: string[][] = []
  let line: string[] = []
  let cell = ''
  let quoted = false
  const endCell = () => {
    line.push(cell.trim())
    cell = ''
  }
  const endLine = () => {
    endCell()
    if (line.some(Boolean)) lines.push(line)
    line = []
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i] as string
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (char === '"' && !cell.trim()) {
      cell = ''
      quoted = true
    } else if (char === separator) endCell()
    else if (char === '\n') endLine()
    else cell += char
  }
  if (cell || line.length) endLine()
  const [headers = [], ...rows] = lines
  return { headers, rows: rows.map((row) => headers.map((_, i) => row[i] ?? '')) }
}

const quote = (cell: string) => (/[",\n;\t]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell)

export function toCsv(
  headers: readonly string[],
  rows: readonly (readonly (string | number)[])[],
  /** For files people open in a spreadsheet: a cell that starts like a formula is kept as text. */
  { safe = false }: { safe?: boolean } = {},
) {
  const clean = (cell: string | number) =>
    quote(safe && typeof cell === 'string' && /^[=+\-@\t]/.test(cell) ? `'${cell}` : String(cell))
  return [headers, ...rows].map((row) => row.map(clean).join(',')).join('\n')
}

/** Hands the person a text file. */
export function downloadText(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
