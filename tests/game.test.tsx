import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { InventoryGrid, type InventoryItem } from '../registry/components/blocks/inventory-grid.tsx'
import { LoadingScreen, type LoadJob, useLoading } from '../registry/components/blocks/loading-screen.tsx'

const START: (InventoryItem | null)[] = [
  { id: 'lamp', name: 'Lamp', picture: null },
  { id: 'match', name: 'Matches', picture: null, count: 7, stack: 12 },
  null,
  { id: 'match', name: 'Matches', picture: null, count: 9, stack: 12 },
  null,
  { id: 'key', name: 'Key', picture: null },
]
function Bag() {
  const [items, setItems] = useState(START)
  return <InventoryGrid items={items} onChange={setItems} columns={3} />
}
const places = () => screen.getAllByRole('gridcell').map((c) => c.querySelector('button')?.ariaLabel)

describe('InventoryGrid with the keyboard', () => {
  it('moves a thing to an empty place', async () => {
    render(<Bag />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}{ArrowRight}{ArrowRight}{Enter}')
    expect(places()).toEqual(['Empty', 'Matches, 7', 'Lamp', 'Matches, 9', 'Empty', 'Key'])
    expect(document.activeElement?.ariaLabel).toBe('Lamp')
    expect(screen.getByRole('status').textContent).toBe('Lamp put in row 1, place 3.')
  })

  it('changes places with what is there, and Escape puts it back', async () => {
    render(<Bag />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}{ArrowDown}{Escape}')
    expect(places()[0]).toBe('Lamp')
    await userEvent.keyboard('{ArrowUp}{Enter}{ArrowDown}{Enter}')
    expect(places()).toEqual(['Matches, 9', 'Matches, 7', 'Empty', 'Lamp', 'Empty', 'Key'])
  })

  it('puts two piles together and leaves the rest', async () => {
    render(<Bag />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{Enter}{ArrowDown}{ArrowLeft}{Enter}')
    expect(places()).toEqual(['Lamp', 'Matches, 4', 'Empty', 'Matches, 12', 'Empty', 'Key'])
  })
})

describe('InventoryGrid with a gamepad', () => {
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false }))
  let frames: FrameRequestCallback[] = []
  let now = 0
  const frame = () =>
    act(() => {
      now += 16
      const due = frames
      frames = []
      for (const f of due) f(now)
    })
  /** Down for one frame, up for the next. 0 is A, 1 is B, 12 to 15 the cross. */
  const press = (index: number) => {
    const button = buttons[index]
    if (!button) throw new Error(`no button ${index}`)
    button.pressed = true
    frame()
    button.pressed = false
    frame()
  }

  beforeEach(() => {
    frames = []
    now = 0
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f))
    vi.stubGlobal('cancelAnimationFrame', () => {
      frames = []
    })
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [{ buttons, axes: [0, 0] }],
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(navigator, 'getGamepads')
  })

  it('picks up with A, walks with the cross, puts down with A', () => {
    render(<Bag />)
    frame()
    press(0)
    press(13)
    press(15)
    press(0)
    expect(places()).toEqual(['Empty', 'Matches, 7', 'Empty', 'Matches, 9', 'Lamp', 'Key'])
  })

  it('puts it back with B', () => {
    render(<Bag />)
    frame()
    press(0)
    press(15)
    press(1)
    expect(places()[0]).toBe('Lamp')
    expect(screen.getByRole('status').textContent).toBe('Lamp is back where it was.')
  })
})

function Yard({ jobs, start }: { jobs: LoadJob[]; start: () => void }) {
  const load = useLoading(jobs)
  return (
    <LoadingScreen
      title="Yard"
      value={load.value}
      step={load.step}
      ready={load.ready}
      failed={load.failed}
      onRetry={load.retry}
      onStart={start}
      data-value={load.value}
    />
  )
}

describe('LoadingScreen', () => {
  it('counts only what is done, says what failed in one sentence, and tries again', async () => {
    let broken = true
    const jobs = [
      { label: 'Loading the hut', what: 'The hut', weight: 1, run: async () => {} },
      {
        label: 'Loading the yard',
        what: 'The yard',
        weight: 3,
        run: async () => {
          if (broken) throw new Error('gone')
        },
      },
    ]
    const start = vi.fn()
    render(<Yard jobs={jobs} start={start} />)
    expect((await screen.findByRole('alert')).textContent).toMatch(/^The yard could not be loaded\./)
    expect(screen.getByRole('region').dataset.value).toBe('0.25')
    broken = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Start' }))
    expect(start).toHaveBeenCalledOnce()
  })
})
