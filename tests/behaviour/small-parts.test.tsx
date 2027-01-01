import './setup'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ButtonGroup } from '@/components/ui/button-group'
import { Checkbox } from '@/components/ui/checkbox'
import { InlineEdit } from '@/components/ui/inline-edit'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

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

it('a tooltip is read out with its control, unless it only repeats the name', async () => {
  const user = userEvent.setup()
  render(
    <>
      <p id="note">Needs a printer</p>
      <Tooltip>
        <TooltipTrigger aria-label="Print" aria-describedby="note" />
        <TooltipContent>Print all four pages</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger aria-label="Close" />
        <TooltipContent>Close</TooltipContent>
      </Tooltip>
    </>,
  )
  const [print, close] = screen.getAllByRole('button')
  await user.tab()
  const words = await screen.findByRole('tooltip')
  expect(print.getAttribute('aria-describedby')).toBe(`note ${words.id}`)
  await user.tab()
  expect(print.getAttribute('aria-describedby')).toBe('note')
  await screen.findByText('Close')
  expect(close.hasAttribute('aria-describedby')).toBe(false)
})

it('a check box draws a mark only when it says something', async () => {
  const user = userEvent.setup()
  const mark = () => document.querySelector('[data-slot=checkbox-indicator] path')?.getAttribute('d')
  const { rerender } = render(<Checkbox aria-label="Kitchen" />)
  expect(mark()).toBeUndefined()
  await user.click(screen.getByRole('checkbox'))
  const tick = mark()
  expect(tick).toBeTruthy()
  rerender(<Checkbox aria-label="Kitchen" indeterminate />)
  expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed')
  expect(mark()).not.toBe(tick)
})
