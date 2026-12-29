import './setup'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { BurnUpChart, plannedPace } from '@/components/ui/burn-up-chart'

const days = [
  { label: 'Fri 5', scope: 8, done: 0, started: 2 },
  { label: 'Sat 6', scope: 8, done: 0, started: 2, off: true },
  { label: 'Mon 8', scope: 10, done: 5, started: 6 },
  { label: 'Tue 9', scope: 10 },
]

it('a burn-up plans nothing for days off and ends at all there is', () => {
  expect(plannedPace(days).map((n) => Math.round(n * 10) / 10)).toEqual([3.3, 3.3, 6.7, 10])
  expect(plannedPace([])).toEqual([])
})

it('a burn-up is read day by day with the arrow keys, starting today', () => {
  render(<BurnUpChart label="Cycle" days={days} />)
  const plot = screen.getByRole('slider', { name: 'Cycle, by day' })
  expect(plot.getAttribute('aria-valuetext')).toBe(
    'Mon 8: To do in all 10 points, Begun 6 points, Finished 5 points, Even pace 6.7 points',
  )
  fireEvent.keyDown(plot, { key: 'ArrowRight' })
  fireEvent.keyDown(plot, { key: 'ArrowRight' })
  expect(plot.getAttribute('aria-valuetext')).not.toContain('Finished')
  expect(screen.getByRole('table', { name: 'Cycle' })).toBeTruthy()
})
