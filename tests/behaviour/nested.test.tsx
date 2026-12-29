import './setup'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Board } from '@/components/blocks/board'
import { Command } from '@/components/ui/command'
import { Sidebar, SidebarGroup, SidebarItem, SidebarProvider, SidebarSub } from '@/components/ui/sidebar'

it('a command goes into a list of its own and back with Backspace', async () => {
  const user = userEvent.setup()
  const chose = vi.fn()
  render(
    <Command
      context="2 invoices"
      groups={[
        {
          label: 'These',
          items: [
            {
              value: 'who',
              label: 'Give to',
              page: {
                placeholder: 'Who?',
                groups: [{ label: 'People', items: [{ value: 'm', label: 'Marta', onSelect: chose }] }],
              },
            },
          ],
        },
      ]}
    />,
  )
  expect(screen.getByText('2 invoices')).toBeTruthy()
  await user.click(screen.getByRole('option', { name: 'Give to' }))
  const box = await screen.findByRole('combobox', { name: 'Who?' })
  expect(document.activeElement).toBe(box)
  await user.keyboard('{Backspace}')
  expect(await screen.findByRole('option', { name: 'Give to' })).toBeTruthy()
  await user.keyboard('{Enter}')
  await user.click(await screen.findByRole('option', { name: 'Marta' }))
  expect(chose).toHaveBeenCalledOnce()
})

it('a sidebar folds a group and a row, and remembers it', async () => {
  localStorage.clear()
  const user = userEvent.setup()
  const view = () =>
    render(
      <SidebarProvider storageKey="work-sidebar">
        <Sidebar>
          <SidebarGroup label="Teams" collapsible>
            <SidebarSub label="Booking" icon={<i />}>
              <SidebarItem icon={<i />} href="#x" action={<button type="button">More</button>}>
                Issues
              </SidebarItem>
            </SidebarSub>
          </SidebarGroup>
        </Sidebar>
      </SidebarProvider>,
    )
  const first = view()
  expect(screen.getByRole('link', { name: 'Issues' })).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Booking' }))
  await waitFor(() => expect(screen.queryByRole('link', { name: 'Issues' })).toBeNull())
  first.unmount()
  view()
  expect(screen.queryByRole('link', { name: 'Issues' })).toBeNull()
})

it('a board card opens with Enter, and Space still picks it up', () => {
  const open = vi.fn()
  render(
    <Board
      label="Work"
      columns={[{ id: 'a', title: 'Now', icon: <svg data-testid="icon" /> }]}
      cards={[{ id: '1', column: 'a', title: 'Fix the gate' }]}
      onMove={() => {}}
      onOpen={open}
      renderMenu={false}
      renderCard={(c) => c.title}
    />,
  )
  const card = document.querySelector('[data-card="1"]') as HTMLElement
  fireEvent.keyDown(card, { key: 'Enter' })
  expect(open).toHaveBeenCalledOnce()
  fireEvent.keyDown(card, { key: ' ' })
  expect(screen.getByText(/picked up/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Move/ })).toBeNull()
})
