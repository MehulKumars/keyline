import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { type Column, DataTable } from '../registry/components/ui/data-table.tsx'
import { Tree } from '../registry/components/ui/tree.tsx'

afterEach(cleanup)

const columns: Column<{ name: string; total: number }>[] = [
  { id: 'name', header: 'Name', value: (r) => r.name },
  { id: 'total', header: 'Total', value: (r) => r.total, numeric: true },
]
const rows = [
  { name: 'Birch', total: 900 },
  { name: 'Ash', total: 10000 },
  { name: 'Cedar', total: 20 },
]
const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => r.querySelector('td')?.textContent)

describe('DataTable', () => {
  it('sorts numbers as numbers and filters', async () => {
    render(<DataTable label="Wood" columns={columns} rows={rows} getRowId={(r) => r.name} />)
    await userEvent.click(screen.getByRole('button', { name: 'Total' }))
    expect(names()).toEqual(['Cedar', 'Birch', 'Ash'])
    await userEvent.type(screen.getByRole('searchbox'), 'ash')
    expect(names()).toEqual(['Ash'])
  })
})

describe('Tree', () => {
  it('opens and walks with the arrow keys', async () => {
    render(<Tree label="Files" items={[{ id: 'a', name: 'src', children: [{ id: 'b', name: 'app.ts' }] }]} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{ArrowDown}')
    expect(document.activeElement?.textContent).toBe('app.ts')
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement?.textContent).toBe('src')
  })
})
