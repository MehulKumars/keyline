import './setup'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HoldButton } from '@/components/motion/hold-button'
import { ReorderList } from '@/components/motion/reorder-list'
import { CopyButton } from '@/components/ui/copy-button'
import { DataTable } from '@/components/ui/data-table'
import { FileDrop } from '@/components/ui/file-drop'
import { Sidebar, SidebarGroup, SidebarItem, SidebarProvider } from '@/components/ui/sidebar'
import { Stepper } from '@/components/ui/stepper'
import { Tree } from '@/components/ui/tree'
import { cn } from '@/lib/cn'

describe('sidebar', () => {
  const view = () =>
    render(
      <SidebarProvider storageKey="behaviour-sidebar">
        <Sidebar>
          <SidebarGroup>
            <SidebarItem icon={<i />} href="#a">
              Inbox
            </SidebarItem>
          </SidebarGroup>
        </Sidebar>
      </SidebarProvider>,
    )
  it('folds with Ctrl B and remembers it next time', async () => {
    localStorage.clear()
    const user = userEvent.setup()
    const first = view()
    const nav = () => screen.getByRole('navigation', { name: 'Main' })
    expect(nav().hasAttribute('data-collapsed')).toBe(false)
    await user.keyboard('{Control>}b{/Control}')
    expect(nav().hasAttribute('data-collapsed')).toBe(true)
    expect(screen.getByRole('link', { name: 'Inbox' })).toBeTruthy()
    first.unmount()
    view()
    expect(nav().hasAttribute('data-collapsed')).toBe(true)
  })
})

describe('data table', () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, name: `Job ${i + 1}`, cost: 120 - i }))
  const view = () =>
    render(
      <DataTable
        label="Jobs"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[
          { id: 'name', header: 'Name', value: (r) => r.name },
          { id: 'cost', header: 'Cost', value: (r) => r.cost, numeric: true },
        ]}
        bulkActions={() => <button type="button">Archive</button>}
      />,
    )
  const first = () => screen.getAllByRole('row')[1]?.textContent

  it('sorts up, down, then back to the given order', async () => {
    const user = userEvent.setup()
    view()
    const cost = screen.getByRole('button', { name: 'Cost' })
    await user.click(cost)
    expect(first()).toContain('Job 12')
    expect(cost.closest('th')?.getAttribute('aria-sort')).toBe('ascending')
    await user.click(cost)
    expect(first()).toContain('Job 1120')
    await user.click(cost)
    expect(cost.closest('th')?.hasAttribute('aria-sort')).toBe(false)
  })
  it('pages, filters back to page one, and explains no matches', async () => {
    const user = userEvent.setup()
    view()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByRole('status').textContent).toBe('11 to 12 of 12')
    const filter = screen.getByRole('searchbox', { name: 'Filter jobs' })
    await user.type(filter, 'job 1')
    expect(screen.getByRole('status').textContent).toBe('1 to 4 of 4')
    await user.type(filter, 'zz')
    expect(screen.getByText('No matches for "job 1zz"')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Clear filter' }))
    expect(screen.getByRole('status').textContent).toBe('1 to 10 of 12')
  })
  it('selects a page, shows the bulk actions and clears', async () => {
    const user = userEvent.setup()
    view()
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows on this page' }))
    const bar = screen.getByRole('toolbar', { name: 'Selected rows' })
    expect(within(bar).getByText('10 selected')).toBeTruthy()
    await user.click(screen.getByRole('checkbox', { name: 'Select Job 1' }))
    expect(within(bar).getByText('9 selected')).toBeTruthy()
    await user.click(within(bar).getByRole('button', { name: 'Clear' }))
    expect(screen.queryByRole('toolbar')).toBeNull()
  })
  it('says when there is nothing at all', () => {
    render(<DataTable label="Jobs" rows={[]} getRowId={String} columns={[]} />)
    expect(screen.getByText('Nothing here yet')).toBeTruthy()
  })
})

describe('tree', () => {
  it('opens, walks, jumps, finds by letter and selects', async () => {
    const user = userEvent.setup()
    const select = vi.fn()
    render(
      <Tree
        label="Files"
        onSelect={select}
        items={[
          { id: 'src', name: 'src', children: [{ id: 'app', name: 'app.ts' }] },
          { id: 'readme', name: 'readme.md' },
        ]}
      />,
    )
    const at = () => document.activeElement?.textContent
    await user.tab()
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(at()).toBe('app.ts')
    await user.keyboard('{ArrowLeft}')
    expect(at()).toBe('src')
    await user.keyboard('{ArrowLeft}')
    expect(screen.queryByText('app.ts')).toBeNull()
    await user.keyboard('{End}')
    expect(at()).toBe('readme.md')
    await user.keyboard('{Home}r{Enter}')
    expect(select).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'readme' }))
  })
})

describe('stepper', () => {
  it('says which steps are done, current and to come', () => {
    render(<Stepper current={1} steps={[{ title: 'Cart' }, { title: 'Pay' }, { title: 'Done' }]} />)
    const items = screen.getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining('Done: Cart'),
      expect.stringContaining('Current: Pay'),
      expect.stringContaining('Upcoming: Done'),
    ])
    expect(items[1]?.getAttribute('aria-current')).toBe('step')
  })
})

describe('file drop', () => {
  it('passes on good files and says why each other one was turned away', () => {
    const onFiles = vi.fn()
    render(<FileDrop onFiles={onFiles} accept=".pdf" maxSize={2000} maxFiles={1} />)
    const file = (name: string, size = 10) => new File(['x'.repeat(size)], name)
    fireEvent.drop(screen.getByText('Drop files here or choose them'), {
      dataTransfer: { files: [file('a.pdf'), file('b.exe'), file('c.pdf', 3000), file('d.pdf')] },
    })
    expect(onFiles).toHaveBeenCalledWith([expect.objectContaining({ name: 'a.pdf' })])
    const said = screen.getByRole('alert').textContent
    expect(said).toContain('b.exe was not added. This type is not accepted.')
    expect(said).toContain('c.pdf was not added. It is 3 KB. The limit is 2 KB.')
    expect(said).toContain('d.pdf was not added. Only 1 file at a time.')
  })
})

describe('copy button', () => {
  it('announces success and failure', async () => {
    const user = userEvent.setup()
    const write = vi.spyOn(navigator.clipboard, 'writeText')
    render(<CopyButton value="pnpm add keyline" label="Copy command" />)
    const button = screen.getByRole('button', { name: 'Copy command' })
    await user.click(button)
    expect(write).toHaveBeenCalledWith('pnpm add keyline')
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Copied'))
    write.mockRejectedValueOnce(new Error('blocked'))
    await user.click(button)
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Could not copy'))
  })
})

describe('hold button', () => {
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
  it('needs a full hold by pointer or key', () => {
    vi.useFakeTimers()
    const confirm = vi.fn()
    render(
      <HoldButton duration={1000} onConfirm={confirm}>
        Delete
      </HoldButton>,
    )
    const button = screen.getByRole('button')
    fireEvent.pointerDown(button, { button: 0 })
    wait(500)
    fireEvent.pointerUp(button)
    wait(2000)
    expect(confirm).not.toHaveBeenCalled()
    fireEvent.keyDown(button, { key: 'Enter' })
    wait(1000)
    expect(confirm).toHaveBeenCalledOnce()
    vi.useRealTimers()
  })
  it('asks a screen reader to press twice', () => {
    const confirm = vi.fn()
    render(<HoldButton onConfirm={confirm}>Delete</HoldButton>)
    const button = screen.getByRole('button')
    fireEvent.click(button, { detail: 0 })
    expect(screen.getByRole('status').textContent).toBe('Press again to confirm')
    expect(confirm).not.toHaveBeenCalled()
    fireEvent.click(button, { detail: 0 })
    expect(confirm).toHaveBeenCalledOnce()
  })
})

function List({ onSettle }: { onSettle: (items: string[]) => void }) {
  const [items, set] = useState(['Sand', 'Prime', 'Paint'])
  return (
    <ReorderList
      label="Jobs"
      items={items}
      onReorder={set}
      onSettle={onSettle}
      getKey={String}
      getLabel={String}
    >
      {(item) => item}
    </ReorderList>
  )
}

describe('reorder list', () => {
  it('moves an item with arrows, Home and End, and says where it went', async () => {
    const user = userEvent.setup()
    const settle = vi.fn()
    render(<List onSettle={settle} />)
    screen.getByRole('button', { name: 'Move Sand' }).focus()
    await user.keyboard('{ArrowDown}')
    expect(settle).toHaveBeenLastCalledWith(['Prime', 'Sand', 'Paint'])
    expect(screen.getByRole('status').textContent).toBe('Sand is now 2 of 3')
    await user.keyboard('{End}')
    expect(settle).toHaveBeenLastCalledWith(['Prime', 'Paint', 'Sand'])
    await user.keyboard('{Home}')
    expect(settle).toHaveBeenLastCalledWith(['Sand', 'Prime', 'Paint'])
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Move Sand')
  })
})

describe('cn', () => {
  it.each([
    [['h-control-md', 'h-control-lg'], 'h-control-lg'],
    [['h-9', 'h-control-sm'], 'h-control-sm'],
    [['duration-quick', 'duration-panel'], 'duration-panel'],
    [['shadow-md', 'shadow-panel'], 'shadow-panel'],
    [['rounded-md', 'rounded-inner-1'], 'rounded-inner-1'],
  ])('lets the later of %j win', (classes, result) => {
    expect(cn(...classes)).toBe(result)
  })
})
