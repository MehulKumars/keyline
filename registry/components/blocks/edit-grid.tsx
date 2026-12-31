'use client'

import { PlusIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ClipboardEvent, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

/** Every cell is text, in the order of the columns. Turn it into numbers or dates when you save. */
export type GridRows = readonly (readonly string[])[]
export type GridCell = readonly [row: number, column: number]
/** Where the selection began and where it is now. The first is the active cell. */
export interface GridRange {
  from: GridCell
  to: GridCell
}

export interface GridColumn {
  id: string
  header: string
  /** Width in rem. */
  width?: number
  numeric?: boolean
  /** Can be read and copied, not changed. */
  locked?: boolean
  /** What is wrong with a value, as a sentence that says how to fix it. */
  check?: (value: string, row: readonly string[]) => string | undefined
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n))

/** The corners of a range, whichever way it was drawn. */
export function gridBox({ from, to }: GridRange) {
  return {
    top: Math.min(from[0], to[0]),
    bottom: Math.max(from[0], to[0]),
    left: Math.min(from[1], to[1]),
    right: Math.max(from[1], to[1]),
  }
}

/** The range as tab separated text, which is what spreadsheets put on the clipboard. */
export function gridToText(rows: GridRows, range: GridRange) {
  const { top, bottom, left, right } = gridBox(range)
  return rows
    .slice(top, bottom + 1)
    .map((row) =>
      row
        .slice(left, right + 1)
        .map((cell) => (/[\t\n"]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell))
        .join('\t'),
    )
    .join('\n')
}

/** Reads what a spreadsheet copied, with quoted cells that hold tabs or line breaks. */
export function textToGrid(text: string): string[][] {
  const out: string[][] = [['']]
  let quoted = false
  const source = text.replace(/\r\n?/g, '\n').replace(/\n$/, '')
  for (let i = 0; i < source.length; i++) {
    const ch = source[i] as string
    const row = out.at(-1) as string[]
    const last = row.length - 1
    if (quoted) {
      if (ch !== '"') row[last] += ch
      else if (source[i + 1] === '"') {
        row[last] += '"'
        i++
      } else quoted = false
    } else if (ch === '"' && row[last] === '') quoted = true
    else if (ch === '\t') row.push('')
    else if (ch === '\n') out.push([''])
    else row[last] += ch
  }
  return out
}

/** Writes values over a range. One value fills the whole range. With `grow`, new rows are added below. */
export function gridPaste(
  rows: GridRows,
  range: GridRange,
  values: readonly (readonly string[])[],
  columns: readonly Pick<GridColumn, 'locked'>[],
  grow = false,
): { rows: GridRows; range: GridRange } {
  const { top, bottom, left, right } = gridBox(range)
  const one = values.length === 1 && values[0]?.length === 1
  const high = one ? bottom - top + 1 : values.length
  const wide = one ? right - left + 1 : Math.max(...values.map((v) => v.length))
  const next = rows.map((r) => [...r])
  if (grow) while (next.length < top + high) next.push(columns.map(() => ''))
  for (let r = 0; r < high; r++)
    for (let c = 0; c < wide; c++) {
      const value = one ? values[0]?.[0] : values[r]?.[c]
      const row = next[top + r]
      if (row && value !== undefined && left + c < columns.length && !columns[left + c]?.locked)
        row[left + c] = value.trim()
    }
  return {
    rows: next,
    range: {
      from: [top, left],
      to: [clamp(top + high - 1, next.length - 1), clamp(left + wide - 1, columns.length - 1)],
    },
  }
}

/** Every cell that does not pass, from the top. */
export function gridErrors(rows: GridRows, columns: readonly GridColumn[]) {
  return rows.flatMap((row, r) =>
    columns.flatMap((column, c) => {
      const message = column.check?.(row[c] ?? '', row)
      return message ? [{ cell: [r, c] as GridCell, message }] : []
    }),
  )
}

export interface EditGridProps {
  /** What the sheet holds. Names it for screen readers. */
  label: string
  columns: GridColumn[]
  rows: GridRows
  onRowsChange: (rows: GridRows) => void
  /** Lets people add rows, and lets a long paste add them. */
  canAddRows?: boolean
  addLabel?: string
  /** Shown when there are no rows. */
  empty?: ReactNode
  loading?: boolean
  className?: string
}

const number = /* @__PURE__ */ new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

/** A table to type in. Arrow keys move, typing replaces, and ranges go to and from any spreadsheet. */
export function EditGrid({
  label,
  columns,
  rows,
  onRowsChange,
  canAddRows,
  addLabel = 'Add row',
  empty = 'No rows yet.',
  loading,
  className,
}: EditGridProps) {
  const [range, setRange] = useState<GridRange>({ from: [0, 0], to: [0, 0] })
  const [draft, setDraft] = useState<string | null>(null)
  const [past, setPast] = useState<GridRows[]>([])
  const [future, setFuture] = useState<GridRows[]>([])
  const [said, setSaid] = useState('')
  const table = useRef<HTMLTableElement>(null)
  const wantsFocus = useRef(false)
  const tapped = useRef(false)

  const lastRow = rows.length - 1
  const lastColumn = columns.length - 1
  const active: GridCell = [clamp(range.from[0], lastRow), clamp(range.from[1], lastColumn)]
  const box = gridBox({ from: active, to: [clamp(range.to[0], lastRow), clamp(range.to[1], lastColumn)] })
  const many = box.top !== box.bottom || box.left !== box.right
  const errors = gridErrors(rows, columns)
  const wrong = new Map(errors.map((e) => [e.cell.join(), e.message]))
  const here = wrong.get(active.join())

  // The cell that has the keyboard changes after React has drawn it.
  useEffect(() => {
    if (!wantsFocus.current || draft !== null) return
    wantsFocus.current = false
    table.current?.querySelector<HTMLElement>('[data-active]')?.focus()
  })

  const go = (from: GridCell, to: GridCell = from) => {
    wantsFocus.current = true
    setSaid('')
    setRange({ from, to })
  }
  const write = (next: GridRows) => {
    setPast((p) => [...p.slice(-99), rows])
    setFuture([])
    onRowsChange(next)
  }
  const back = (redo: boolean) => {
    const [stack, setStack, setOther] = redo
      ? ([future, setFuture, setPast] as const)
      : ([past, setPast, setFuture] as const)
    const to = stack.at(-1)
    if (!to) return
    setStack(stack.slice(0, -1))
    setOther((s) => [...s, rows])
    onRowsChange(to)
    wantsFocus.current = true
    setSaid(redo ? 'Done again' : 'Undone')
  }
  const commit = (move: GridCell = [0, 0]) => {
    const [r, c] = active
    if (draft !== null && draft !== rows[r]?.[c])
      write(rows.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? draft.trim() : cell)) : row)))
    setDraft(null)
    go([clamp(r + move[0], lastRow), clamp(c + move[1], lastColumn)])
  }
  const edit = (start?: string) => {
    if (columns[active[1]]?.locked) return setSaid('This column cannot be changed')
    setRange({ from: active, to: active })
    setDraft(start ?? rows[active[0]]?.[active[1]] ?? '')
  }
  const addRow = () => {
    write([...rows, columns.map(() => '')])
    go([rows.length, 0])
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (draft !== null) {
      const move: Record<string, GridCell> = {
        Enter: [event.shiftKey ? -1 : 1, 0],
        Tab: [0, event.shiftKey ? -1 : 1],
      }
      const step = move[event.key]
      if (event.key === 'Escape') {
        setDraft(null)
        wantsFocus.current = true
      } else if (step && !event.nativeEvent.isComposing) commit(step)
      else return
      event.preventDefault()
      event.stopPropagation()
      return
    }
    const command = event.ctrlKey || event.metaKey
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    const at = event.shiftKey ? range.to : active
    const jump: Record<string, GridCell> = {
      ArrowUp: [command ? 0 : at[0] - 1, at[1]],
      ArrowDown: [command ? lastRow : at[0] + 1, at[1]],
      ArrowLeft: [at[0], command ? 0 : at[1] - 1],
      ArrowRight: [at[0], command ? lastColumn : at[1] + 1],
      PageUp: [at[0] - 10, at[1]],
      PageDown: [at[0] + 10, at[1]],
      Home: [command ? 0 : at[0], 0],
      End: [command ? lastRow : at[0], lastColumn],
    }
    const target = jump[key]
    if (target) {
      const cell: GridCell = [clamp(target[0], lastRow), clamp(target[1], lastColumn)]
      if (event.shiftKey) {
        setRange({ from: active, to: cell })
      } else go(cell)
    } else if (command && key === 'z') back(event.shiftKey)
    else if (command && key === 'y') back(true)
    else if (command && key === 'a') setRange({ from: [0, 0], to: [lastRow, lastColumn] })
    else if (key === 'Enter' || key === 'F2') edit()
    else if (key === 'Delete' || key === 'Backspace') write(gridPaste(rows, range, [['']], columns).rows)
    else if (key === 'Escape' && many) go(active)
    else if (event.key.length === 1 && !command && !event.altKey) edit(event.key)
    else return
    event.preventDefault()
  }

  const onCopy = (event: ClipboardEvent, cut = false) => {
    if (draft !== null || !rows.length) return
    event.preventDefault()
    event.clipboardData.setData('text/plain', gridToText(rows, range))
    if (cut) write(gridPaste(rows, range, [['']], columns).rows)
    const cells = (box.bottom - box.top + 1) * (box.right - box.left + 1)
    setSaid(`${cells} ${cells === 1 ? 'cell' : 'cells'} ${cut ? 'cut' : 'copied'}`)
  }
  const onPaste = (event: ClipboardEvent) => {
    if (draft !== null || !rows.length) return
    event.preventDefault()
    const done = gridPaste(
      rows,
      range,
      textToGrid(event.clipboardData.getData('text/plain')),
      columns,
      canAddRows,
    )
    write(done.rows)
    setRange(done.range)
    wantsFocus.current = true
    setSaid('Pasted')
  }

  const picked = rows.slice(box.top, box.bottom + 1).flatMap((r) => r.slice(box.left, box.right + 1))
  const figures = picked.filter((v) => v !== '' && Number.isFinite(Number(v))).map(Number)
  const nextError =
    errors.find(({ cell: [r, c] }) => r > active[0] || (r === active[0] && c > active[1])) ?? errors[0]

  return (
    <div
      data-slot="edit-grid"
      aria-busy={loading || undefined}
      className={cn('panel w-full min-w-0 overflow-hidden', className)}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: listens to keys and the clipboard for the cells inside */}
      <div
        className="max-h-[32rem] overflow-auto overscroll-contain"
        onKeyDown={rows.length && !loading ? onKeyDown : undefined}
        onCopy={onCopy}
        onCut={(e) => onCopy(e, true)}
        onPaste={onPaste}
      >
        <table
          ref={table}
          // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the cells can be moved through and typed in
          role="grid"
          aria-label={label}
          aria-multiselectable
          aria-rowcount={rows.length + 1}
          className="w-full table-fixed border-separate border-spacing-0 select-none text-sm"
          style={{ minWidth: `${3 + columns.reduce((sum, c) => sum + (c.width ?? 8), 0)}rem` }}
        >
          <colgroup>
            <col style={{ width: '3rem' }} />
            {columns.map((c) => (
              <col key={c.id} style={{ width: `${c.width ?? 8}rem` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <td className="sticky top-0 left-0 z-20 border-r border-b bg-sunken" />
              {columns.map((c, i) => (
                <th
                  key={c.id}
                  scope="col"
                  className={cn(
                    'sticky top-0 z-10 h-9 truncate border-b bg-sunken px-2.5 text-left font-medium text-muted-foreground not-last:border-r',
                    c.numeric && 'text-right',
                    rows.length > 0 && i >= box.left && i <= box.right && 'text-foreground',
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 6 }, (_, r) => (
                <tr key={r}>
                  {[null, ...columns].map((c) => (
                    <td key={c?.id ?? 'number'} className="h-9 border-b px-2.5">
                      <Skeleton shape="text" className={c ? 'max-w-24' : 'w-4'} />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading &&
              rows.map((row, r) => (
                <tr key={r} aria-rowindex={r + 2} className="group/row">
                  <th
                    scope="row"
                    className={cn(
                      'sticky left-0 z-10 border-r border-b bg-sunken text-center font-normal text-muted-foreground text-xs tabular-nums group-last/row:border-b-0',
                      r >= box.top && r <= box.bottom && 'text-foreground',
                    )}
                  >
                    {r + 1}
                  </th>
                  {columns.map((column, c) => {
                    const isActive = r === active[0] && c === active[1]
                    const inRange = r >= box.top && r <= box.bottom && c >= box.left && c <= box.right
                    const message = wrong.get(`${r},${c}`)
                    return (
                      // biome-ignore lint/a11y/useKeyWithClickEvents: the box around the table listens to the keys
                      <td
                        key={column.id}
                        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a cell of an editable grid
                        role="gridcell"
                        data-active={isActive || undefined}
                        aria-selected={inRange}
                        aria-readonly={column.locked || undefined}
                        aria-invalid={message ? true : undefined}
                        tabIndex={isActive ? 0 : -1}
                        onPointerDown={(event) => {
                          if (isActive && draft !== null) return
                          tapped.current = isActive && event.pointerType !== 'mouse'
                          if (draft !== null) commit()
                          if (event.shiftKey) setRange({ from: active, to: [r, c] })
                          else go([r, c])
                        }}
                        onPointerEnter={(event) => {
                          if (event.buttons === 1 && event.pointerType === 'mouse' && draft === null)
                            setRange({ from: active, to: [r, c] })
                        }}
                        onClick={() => tapped.current && draft === null && edit()}
                        onDoubleClick={() => draft === null && edit()}
                        className={cn(
                          'relative h-9 cursor-cell border-b px-2.5 outline-none not-last:border-r group-last/row:border-b-0 pointer-coarse:h-11',
                          column.numeric && 'text-right tabular-nums',
                          column.locked && 'text-muted-foreground',
                          message && 'bg-destructive-soft text-destructive-text',
                          inRange && many && !isActive && 'bg-brand-soft',
                          isActive && 'z-1 ring-2 ring-active ring-inset',
                        )}
                      >
                        {isActive && draft !== null ? (
                          // design-ok: it fills the cell, which already draws the outline and the padding
                          <input
                            // biome-ignore lint/a11y/noAutofocus: the person just asked to type here
                            autoFocus
                            aria-label={`${column.header}, row ${r + 1}`}
                            value={draft}
                            inputMode={column.numeric ? 'decimal' : undefined}
                            autoComplete="off"
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={() => {
                              if (draft !== row[c])
                                write(gridPaste(rows, { from: [r, c], to: [r, c] }, [[draft]], columns).rows)
                              setDraft(null)
                            }}
                            className={cn(
                              'absolute inset-0 size-full select-text bg-background px-2.5 text-foreground outline-none ring-2 ring-active ring-inset max-sm:text-base',
                              column.numeric && 'text-right tabular-nums',
                            )}
                          />
                        ) : (
                          <span
                            className="block truncate"
                            title={row[c] && row[c].length > 24 ? row[c] : undefined}
                          >
                            {row[c]}
                            {message && <span className="sr-only">, {message}</span>}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && (
          <p className="px-4 py-10 text-center text-muted-foreground text-sm">{empty}</p>
        )}
      </div>

      <div className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 border-t bg-sunken px-2 py-1.5 text-sm">
        {canAddRows && !loading && (
          <Button size="sm" variant="ghost" onClick={addRow}>
            <PlusIcon /> {addLabel}
          </Button>
        )}
        <p role="status" className="min-w-0 flex-1 px-1 text-muted-foreground tabular-nums">
          {here ? (
            <span className="flex items-center gap-1.5 text-destructive-text">
              <WarningCircleIcon aria-hidden weight="bold" className="size-4 shrink-0" />
              {here}
            </span>
          ) : many && figures.length > 1 ? (
            `${figures.length} numbers, sum ${number.format(figures.reduce((a, b) => a + b, 0))}`
          ) : (
            said
          )}
        </p>
        {!loading && nextError && (
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive-text"
            onClick={() => go(nextError.cell)}
          >
            {errors.length === 1 ? '1 cell to fix' : `${errors.length} cells to fix`}
          </Button>
        )}
      </div>
    </div>
  )
}
