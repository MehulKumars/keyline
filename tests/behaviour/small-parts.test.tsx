import './setup'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ButtonGroup } from '@/components/ui/button-group'
import { InlineEdit } from '@/components/ui/inline-edit'

it('inline edit saves on Enter, takes back on Escape and does not keep an empty title', async () => {
  const user = userEvent.setup()
  const save = vi.fn()
  render(<InlineEdit label="Title" value="Rye bread" onValueChange={save} />)
  const field = screen.getByLabelText<HTMLTextAreaElement>('Title')
  await user.type(field, ' at night{Enter}')
  expect(save).toHaveBeenCalledWith('Rye bread at night')
  save.mockClear()
  await user.clear(field)
  await user.tab()
  expect(field.value).toBe('Rye bread')
  await user.type(field, '!!{Escape}')
  await act(() => new Promise((r) => setTimeout(r, 40)))
  expect(field.value).toBe('Rye bread')
  expect(save).not.toHaveBeenCalled()
})

it('a button group has a name', () => {
  render(
    <ButtonGroup label="Zoom">
      <button type="button">In</button>
    </ButtonGroup>,
  )
  expect(screen.getByRole('group', { name: 'Zoom' })).toBeTruthy()
})
