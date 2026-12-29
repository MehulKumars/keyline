import './setup'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { RowList } from '@/components/ui/row-list'

const sections = [
  { id: 'a', title: 'Now', items: ['one', 'two', 'three'] },
  { id: 'b', title: 'Later', items: ['four'] },
]
function List({ open = () => {}, page = false }: { open?: (item: string) => void; page?: boolean }) {
  const [on, setOn] = useState<string[]>([])
  return (
    <>
      <RowList
        label="Things"
        sections={sections}
        getKey={(x) => x}
        getLabel={(x) => x}
        renderRow={(x) => (
          <>
            {x} <button type="button">Edit {x}</button>
          </>
        )}
        selected={on}
        onSelectedChange={setOn}
        onOpen={open}
        keys={page ? 'page' : 'self'}
      />
      <output data-testid="on">{on.join(' ')}</output>
    </>
  )
}
const on = () => screen.getByTestId('on').textContent
const here = () => document.activeElement as HTMLElement

describe('row list', () => {
  it('moves with J and K and selects with X from anywhere on the page', () => {
    const open = vi.fn()
    render(<List page open={open} />)
    fireEvent.keyDown(document.body, { key: 'j' })
    fireEvent.keyDown(document.body, { key: 'j' })
    expect(here().dataset.row).toBe('two')
    fireEvent.keyDown(here(), { key: 'x' })
    expect(on()).toBe('two')
    fireEvent.keyDown(here(), { key: 'ArrowDown', shiftKey: true })
    expect(on()).toBe('two three')
    fireEvent.keyDown(here(), { key: 'Enter' })
    expect(open).toHaveBeenCalledWith('three')
  })
  it('leaves Enter on a button in the row to the button', () => {
    const open = vi.fn()
    render(<List open={open} />)
    fireEvent.keyDown(screen.getByRole('button', { name: 'Edit one' }), { key: 'Enter' })
    expect(open).not.toHaveBeenCalled()
  })
  it('selects a range with a Shift click and passes over what is folded', async () => {
    const user = userEvent.setup()
    render(<List />)
    await user.click(screen.getByRole('checkbox', { name: 'Select one' }))
    await user.keyboard('{Shift>}')
    await user.click(screen.getByRole('row', { name: 'three' }))
    await user.keyboard('{/Shift}')
    expect(on()).toBe('one two three')
    await user.click(screen.getByRole('button', { name: /Now/ }))
    expect(screen.queryByRole('row', { name: 'one' })).toBeNull()
    expect(screen.getByRole('row', { name: 'four' }).tabIndex).toBe(0)
  })
})
