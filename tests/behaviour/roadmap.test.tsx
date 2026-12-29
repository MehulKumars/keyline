import './setup'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Roadmap } from '@/components/blocks/roadmap'

it('a roadmap bar moves by days with the arrows and changes its end with Alt', () => {
  const change = vi.fn()
  const row = { id: 'maps', name: 'Maps', start: new Date(2027, 2, 20), end: new Date(2027, 3, 2) }
  render(
    <Roadmap
      label="Plan"
      locale="en-GB"
      today={new Date(2027, 2, 1)}
      sections={[{ id: 's', rows: [row] }]}
      onChange={change}
    />,
  )
  const bar = screen.getByRole('button', { name: 'Maps, 20 Mar to 2 Apr' })
  // The clocks change in between, and a day is still a day.
  fireEvent.keyDown(bar, { key: 'ArrowRight', shiftKey: true })
  expect(change).toHaveBeenLastCalledWith('maps', { start: new Date(2027, 2, 27), end: new Date(2027, 3, 9) })
  fireEvent.keyDown(bar, { key: 'ArrowLeft', altKey: true })
  expect(change).toHaveBeenLastCalledWith('maps', { start: row.start, end: new Date(2027, 3, 1) })
})
