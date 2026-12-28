import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { agendaOf } from '../registry/components/blocks/agenda.tsx'
import {
  EditGrid,
  type GridColumn,
  type GridRows,
  gridErrors,
  gridPaste,
  gridToText,
  textToGrid,
} from '../registry/components/blocks/edit-grid.tsx'
import { ranked } from '../registry/components/blocks/leaderboard.tsx'
import { monthWeeks } from '../registry/components/blocks/month-view.tsx'
import { pace } from '../registry/components/blocks/usage.tsx'
import { hits, nearest } from '../registry/components/pages/search-page.tsx'

afterEach(cleanup)

const columns: GridColumn[] = [
  { id: 'a', header: 'Loaf' },
  { id: 'b', header: 'Count', check: (v: string) => (/^\d+$/.test(v) ? undefined : 'Write a number') },
]
const rows = [
  ['Rye', '10'],
  ['Milk', '20'],
]

function Sheet() {
  const [value, setValue] = useState<GridRows>(rows)
  return <EditGrid label="Bake" columns={columns} rows={value} onRowsChange={setValue} />
}

describe('edit grid', () => {
  it('copies and reads tab separated text, with quotes', () => {
    const all = { from: [1, 1], to: [0, 0] } as const
    expect(gridToText(rows, all)).toBe('Rye\t10\nMilk\t20')
    expect(textToGrid('"a\tb"\t"say ""hi"""\r\nc\td\r\n')).toEqual([
      ['a\tb', 'say "hi"'],
      ['c', 'd'],
    ])
  })
  it('pastes over the edge, fills a range with one value and respects locked columns', () => {
    const at = { from: [1, 0], to: [1, 0] } as const
    const long = [
      ['Oat', '5', 'lost'],
      ['Corn', '6'],
    ]
    expect(gridPaste(rows, at, long, columns).rows).toEqual([rows[0], ['Oat', '5']])
    expect(gridPaste(rows, at, long, columns, true).rows).toHaveLength(3)
    const fill = gridPaste(rows, { from: [0, 0], to: [1, 1] }, [['x']], [{ locked: true }, {}])
    expect(fill.rows).toEqual([
      ['Rye', 'x'],
      ['Milk', 'x'],
    ])
    expect(gridErrors(fill.rows, columns).map((e) => e.cell)).toEqual([
      [0, 1],
      [1, 1],
    ])
  })
  it('moves, types, cancels and undoes from the keyboard', async () => {
    render(<Sheet />)
    const cell = (i: number) => screen.getAllByRole('gridcell')[i]?.textContent
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}42{Enter}')
    expect(cell(1)).toBe('42')
    expect(document.activeElement?.textContent).toBe('20')
    await userEvent.keyboard('9{Escape}')
    expect(cell(3)).toBe('20')
    await userEvent.keyboard('{Control>}z{/Control}')
    expect(cell(1)).toBe('10')
  })
})

describe('work views', () => {
  it('finds the gaps and what is on now', () => {
    const at = (h: number, m = 0) => new Date(2027, 0, 6, h, m)
    const day = agendaOf(
      [
        { id: 'b', title: 'B', start: at(12), end: at(13) },
        { id: 'a', title: 'A', start: at(9), end: at(10) },
      ],
      at(9, 30),
    )
    expect(day.map((d) => d.kind)).toEqual(['event', 'gap', 'event'])
    expect(day.map((d) => d.when)).toEqual(['now', 'next', 'next'])
  })
  it('gives equal scores the same place and skips the next one', () => {
    const list = [5, 9, 9, 2].map((score, i) => ({ id: String(i), name: 'x', score }))
    expect(ranked(list).map((r) => r.rank)).toEqual([1, 1, 3, 4])
  })
  it('keeps a long event in one lane and cuts it at the week', () => {
    const weeks = monthWeeks(
      new Date(2027, 0, 1),
      [
        { id: 'k', title: 'Kiln', start: new Date(2027, 0, 9), end: new Date(2027, 0, 12) },
        { id: 'c', title: 'Class', start: new Date(2027, 0, 12, 18), end: new Date(2027, 0, 12, 20) },
      ],
      1,
    )
    expect(weeks[1]?.bars.map((b) => [b.from, b.to, b.lane])).toEqual([[5, 6, 0]])
    expect(weeks[2]?.bars.map((b) => [b.from, b.to, b.lane])).toEqual([
      [0, 1, 0],
      [1, 1, 1],
    ])
  })
  it('says when a limit is reached at this pace', () => {
    const from = new Date(2027, 0, 1)
    const reset = new Date(2027, 0, 31)
    const now = new Date(2027, 0, 11)
    expect(pace({ used: 50, limit: 100, from, reset, now }).runsOut?.getDate()).toBe(21)
    expect(pace({ used: 10, limit: 100, from, reset, now }).runsOut).toBeUndefined()
  })
  it('marks hits and guesses a misspelt word', () => {
    expect(hits('New mast step', 'mast')).toEqual([
      { text: 'New ', hit: false },
      { text: 'mast', hit: true },
      { text: ' step', hit: false },
    ])
    expect(nearest('varnsh', ['mast', 'varnish'])).toBe('varnish')
  })
})
