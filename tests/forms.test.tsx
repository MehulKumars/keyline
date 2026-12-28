import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { addMonths, Calendar } from '@/components/ui/calendar'
import { parseDate } from '@/components/ui/date-picker'
import { checkFiles } from '@/components/ui/file-drop'

afterEach(cleanup)

describe('calendar', () => {
  const press = (key: string) => fireEvent.keyDown(document.activeElement as Element, { key })
  const focused = () => document.activeElement?.getAttribute('aria-label')

  it('moves by day, week, row end and month with the keyboard', () => {
    render(<Calendar autoFocus defaultValue={new Date(2027, 0, 31)} />)
    press('ArrowLeft')
    expect(focused()).toContain('30 January')
    press('ArrowUp')
    expect(focused()).toContain('23 January')
    press('Home')
    expect(focused()).toContain('18 January')
    press('End')
    expect(focused()).toContain('24 January')
    press('PageDown')
    expect(focused()).toContain('24 February')
  })

  it('orders a range picked backwards', () => {
    const change = vi.fn()
    render(<Calendar mode="range" defaultMonth={new Date(2027, 0, 1)} onValueChange={change} />)
    fireEvent.click(screen.getByRole('button', { name: /20 January/ }))
    fireEvent.click(screen.getByRole('button', { name: /12 January/ }))
    expect(change).toHaveBeenLastCalledWith({ from: new Date(2027, 0, 12), to: new Date(2027, 0, 20) })
  })

  it('stays inside a shorter month', () => {
    expect(addMonths(new Date(2027, 0, 31), 1)).toEqual(new Date(2027, 1, 28))
  })
})

describe('parseDate', () => {
  it.each(['12 Mar 2027', '12/03/2027', '2027-03-12', 'March 12, 2027', '12.3.27'])('reads %s', (text) => {
    expect(parseDate(text)).toEqual(new Date(2027, 2, 12))
  })
  it.each(['31/02/2027', 'next week', '12/03', ''])('refuses %s', (text) => {
    expect(parseDate(text)).toBeNull()
  })
})

describe('checkFiles', () => {
  it('gives the reason for each file it turns away', () => {
    const file = (name: string, size: number) => new File(['x'.repeat(size)], name)
    const { accepted, rejected } = checkFiles([file('a.pdf', 10), file('b.exe', 10), file('c.pdf', 3000)], {
      accept: '.pdf',
      maxSize: 2000,
    })
    expect(accepted.map((f) => f.name)).toEqual(['a.pdf'])
    expect(rejected.map((r) => r.reason)).toEqual([
      'This type is not accepted. Use .pdf.',
      'It is 3 KB. The limit is 2 KB.',
    ])
  })
})
