import './setup'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AsyncButton } from '@/components/motion/async-button'
import { Correction } from '@/components/motion/correction'
import { Dock, DockItem } from '@/components/motion/dock'
import { ElasticType } from '@/components/motion/elastic-type'
import { FlapText } from '@/components/motion/flap-text'
import { FlowLines } from '@/components/motion/flow-lines'
import { FoldOut } from '@/components/motion/fold-out'
import { InRegister } from '@/components/motion/in-register'
import { PrintIn } from '@/components/motion/print-in'
import { ScrollInk } from '@/components/motion/scroll-ink'
import { SlideConfirm } from '@/components/motion/slide-confirm'
import { Ticker } from '@/components/motion/ticker'

/** What a screen reader gets: everything that is not hidden from it. */
function heard(root: Element) {
  const copy = root.cloneNode(true) as Element
  for (const hidden of copy.querySelectorAll('[aria-hidden=true]')) hidden.remove()
  return copy.textContent?.replace(/\s+/g, ' ').trim()
}
const settle = () => act(async () => {})

describe('AsyncButton', () => {
  it('says that it worked, once per press', async () => {
    vi.useFakeTimers()
    let finish = () => {}
    const work = vi.fn(() => new Promise<void>((ready) => (finish = ready)))
    render(
      <AsyncButton onClick={work} working="Saving" done="Saved">
        Save
      </AsyncButton>,
    )
    const button = screen.getByRole('button')
    fireEvent.click(button)
    fireEvent.click(button)
    expect(work).toHaveBeenCalledTimes(1)
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.getByRole('status').textContent).toBe('Saving')
    expect(button.getAttribute('aria-busy')).toBe('true')
    finish()
    await settle()
    expect(screen.getByRole('status').textContent).toBe('Saved')
    act(() => void vi.advanceTimersByTime(2000))
    expect(screen.getByRole('status').textContent).toBe('')
    vi.useRealTimers()
  })

  it('shows no spinner for quick work', async () => {
    vi.useFakeTimers()
    render(
      <AsyncButton onClick={() => Promise.resolve()} working="Saving" done="Saved">
        Save
      </AsyncButton>,
    )
    fireEvent.click(screen.getByRole('button'))
    await settle()
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.getByRole('status').textContent).toBe('Saved')
    vi.useRealTimers()
  })

  it('hands over the error and can be tried again', async () => {
    const onFail = vi.fn()
    const work = vi.fn(() => Promise.reject(new Error('offline')))
    render(
      <AsyncButton onClick={work} onFail={onFail} working="Saving" done="Saved" failed="Try again">
        Save
      </AsyncButton>,
    )
    fireEvent.click(screen.getByRole('button'))
    await settle()
    expect(onFail.mock.calls[0]?.[0]).toMatchObject({ message: 'offline' })
    expect(screen.getByRole('status').textContent).toContain('Try again')
    fireEvent.click(screen.getByRole('button'))
    await settle()
    expect(work).toHaveBeenCalledTimes(2)
  })
})

describe('SlideConfirm', () => {
  it('needs two presses without a drag, so one can never pay', async () => {
    const pay = vi.fn()
    render(
      <SlideConfirm onConfirm={pay} done="Paid">
        Slide to pay 12 euros
      </SlideConfirm>,
    )
    const handle = screen.getByRole('button', { name: 'Slide to pay 12 euros' })
    fireEvent.click(handle)
    expect(pay).not.toHaveBeenCalled()
    expect(screen.getByRole('status').textContent).toBe('Press again to confirm')
    fireEvent.click(handle)
    await settle()
    expect(pay).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status').textContent).toBe('Paid')
    fireEvent.click(handle)
    expect(pay).toHaveBeenCalledTimes(1)
  })

  it('goes back and says so when the work fails', async () => {
    render(
      <SlideConfirm onConfirm={() => Promise.reject(new Error('no'))} done="Paid" failed="The bank said no.">
        Slide to pay
      </SlideConfirm>,
    )
    const handle = screen.getByRole('button')
    fireEvent.click(handle)
    fireEvent.click(handle)
    await settle()
    expect(screen.getByRole('status').textContent).toBe('The bank said no.')
    expect(handle.getAttribute('aria-disabled')).toBeNull()
  })
})

describe('what is moved is still read as one piece', () => {
  it('ElasticType', () => {
    const { container } = render(<ElasticType as="h2">Second half</ElasticType>)
    expect(heard(container)).toBe('Second half')
    expect(screen.getByRole('heading', { name: 'Second half' })).toBeTruthy()
  })
  it('FlapText keeps its size and says only the text', () => {
    const { container, rerender } = render(<FlapText length={8}>Boarding</FlapText>)
    const flaps = () => container.querySelectorAll('[aria-hidden=true] > span').length
    const before = flaps()
    rerender(<FlapText length={8}>Late</FlapText>)
    expect(flaps()).toBe(before)
    expect(heard(container)).toBe('Late')
  })
  it('Correction says was and now', () => {
    const { container } = render(
      <p>
        We meet on <Correction from="Tuesday" to="Thursday" />.
      </p>,
    )
    expect(heard(container)).toBe('We meet on was Tuesday, now Thursday.')
  })
  it('ScrollInk and InRegister', () => {
    const { container } = render(
      <>
        <ScrollInk>We find the one part that is broken.</ScrollInk>
        <InRegister as="h1">We print on Monday</InRegister>
      </>,
    )
    expect(heard(container)).toBe('We find the one part that is broken. We print on Monday')
  })
  it('PrintIn leaves what is inside alone', () => {
    render(
      <PrintIn>
        <p>Harbour swim</p>
      </PrintIn>,
    )
    expect(screen.getByText('Harbour swim')).toBeTruthy()
  })
})

describe('Dock', () => {
  it('has names, marks the tool in use and moves with the arrow keys', async () => {
    const pick = vi.fn()
    render(
      <Dock aria-label="Tools">
        <DockItem label="Pencil" active>
          p
        </DockItem>
        <DockItem label="Eraser" active={false} onClick={pick}>
          e
        </DockItem>
      </Dock>,
    )
    const pencil = screen.getByRole('button', { name: 'Pencil' })
    const eraser = screen.getByRole('button', { name: 'Eraser' })
    expect(pencil.getAttribute('aria-pressed')).toBe('true')
    act(() => pencil.focus())
    fireEvent.keyDown(pencil, { key: 'ArrowRight' })
    await settle()
    expect(document.activeElement).toBe(eraser)
    fireEvent.click(eraser)
    expect(pick).toHaveBeenCalledTimes(1)
  })
})

describe('FoldOut', () => {
  it('keeps the folded panels out of reach until it is open', () => {
    render(
      <FoldOut openLabel="Open the map" closeLabel="Fold it up">
        <p>Cover</p>
        <a href="/north">North</a>
      </FoldOut>,
    )
    const folded = () => screen.getByText('North').closest('[inert]')
    expect(folded()).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Open the map' }))
    expect(folded()).toBeNull()
    expect(screen.getByRole('button', { name: 'Fold it up' }).getAttribute('aria-expanded')).toBe('true')
  })
})

describe('Ticker', () => {
  it('stands still without a copy or a button when everything fits', () => {
    render(
      <Ticker label="Breads">
        <p>Rye</p>
      </Ticker>,
    )
    expect(screen.getByRole('region', { name: 'Breads' })).toBeTruthy()
    expect(screen.getAllByText('Rye')).toHaveLength(1)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('FlowLines', () => {
  it('draws a line for each flow whose two ends exist', () => {
    const { container } = render(
      <FlowLines
        flows={[
          { from: 'a', to: 'b' },
          { from: 'a', to: 'nowhere' },
        ]}
      >
        <p data-flow="a">A</p>
        <p data-flow="b">B</p>
      </FlowLines>,
    )
    expect(container.querySelectorAll('svg g')).toHaveLength(1)
  })
})
