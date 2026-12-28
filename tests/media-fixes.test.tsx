import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Field, FieldLabel } from '@/components/ui/field'
import { PromptInput } from '@/components/ui/prompt-input'
import { TagInput } from '@/components/ui/tag-input'
import { VideoPlayer } from '@/components/ui/video-player'

beforeEach(() => {
  sessionStorage.clear()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

describe('prompt input', () => {
  const box = () => screen.getByRole<HTMLTextAreaElement>('textbox')
  const type = (value: string) => fireEvent.change(box(), { target: { value } })

  it('leaves words and files behind when the conversation changes, and never sends them to the next one', () => {
    const send = vi.fn()
    const view = (key: string) => <PromptInput draftKey={key} accept=".pdf" onSend={send} />
    const { rerender } = render(view('harbour'))
    type('Which berth')
    fireEvent.change(screen.getByLabelText('Files'), { target: { files: [new File(['a'], 'chart.pdf')] } })
    expect(screen.getByText('chart.pdf')).toBeTruthy()
    rerender(view('bakery'))
    expect(box().value).toBe('')
    expect(screen.queryByText('chart.pdf')).toBeNull()
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(send).not.toHaveBeenCalled()
    rerender(view('harbour'))
    expect(box().value).toBe('Which berth')
  })

  it('gives a failed message back to its own conversation, and lets the next one send meanwhile', async () => {
    let fail = () => {}
    const send = vi.fn((text: string) =>
      text === 'Which berth' ? new Promise((_, no) => (fail = () => no(new Error('offline')))) : true,
    )
    const view = (key: string) => <PromptInput draftKey={key} onSend={send} />
    const { rerender } = render(view('harbour'))
    type('Which berth')
    fireEvent.keyDown(box(), { key: 'Enter' })
    rerender(view('bakery'))
    type('Rye for Saturday')
    fireEvent.keyDown(box(), { key: 'Enter' })
    expect(send).toHaveBeenLastCalledWith('Rye for Saturday', [])
    await act(async () => fail())
    expect(box().value).toBe('')
    rerender(view('harbour'))
    expect(box().value).toBe('Which berth')
  })

  it('keeps the next question when the last one fails, and brings the failed one back once', async () => {
    let fail = () => {}
    const send = vi.fn(() => new Promise((_, no) => (fail = () => no(new Error('offline')))))
    const { rerender } = render(<PromptInput onSend={send} />)
    type('High tide?')
    fireEvent.keyDown(box(), { key: 'Enter' })
    type('And low?')
    await act(async () => fail())
    expect(box().value).toBe('High tide?\n\nAnd low?')
    type('Moon?')
    rerender(
      <PromptInput
        onSend={() => {
          throw new Error('offline')
        }}
      />,
    )
    fireEvent.keyDown(box(), { key: 'Enter' })
    await waitFor(() => expect(box().value).toBe('Moon?'))
  })

  it('does not send on the Enter that confirms a word', () => {
    const send = vi.fn()
    render(<PromptInput onSend={send} />)
    type('みなと')
    fireEvent.keyDown(box(), { key: 'Enter', keyCode: 229 })
    expect(send).not.toHaveBeenCalled()
  })

  it('keeps the keyboard in the box after Send and Stop', () => {
    const { rerender } = render(<PromptInput onSend={() => {}} />)
    type('High tide?')
    const send = screen.getByRole('button', { name: 'Send' })
    send.focus()
    fireEvent.click(send)
    expect(document.activeElement).toBe(box())
    rerender(<PromptInput running onSend={() => {}} />)
    const stop = screen.getByRole('button', { name: 'Stop' })
    stop.focus()
    fireEvent.click(stop)
    expect(document.activeElement).toBe(box())
  })

  it('takes dropped files and leaves dropped words to the browser', () => {
    render(<PromptInput accept=".pdf" onSend={() => {}} />)
    // fireEvent returns false when the event was cancelled.
    expect(fireEvent.dragOver(box(), { dataTransfer: { types: ['text/plain'] } })).toBe(true)
    expect(fireEvent.drop(box(), { dataTransfer: { types: ['text/plain'], files: [] } })).toBe(true)
    expect(fireEvent.dragOver(box(), { dataTransfer: { types: ['Files'] } })).toBe(false)
  })
})

describe('tag input', () => {
  it('sends every tag in the form under its own name, also inside a Field', () => {
    render(
      <form data-testid="form">
        <Field>
          <FieldLabel>Birds seen</FieldLabel>
          <TagInput name="birds" defaultValue={['Wren', 'Grey heron']} />
        </Field>
      </form>,
    )
    expect(new FormData(screen.getByTestId<HTMLFormElement>('form')).getAll('birds')).toEqual([
      'Wren',
      'Grey heron',
    ])
  })

  it('does not add on the Enter that confirms a word, and holding Backspace spares the tags', () => {
    const change = vi.fn()
    render(<TagInput aria-label="Birds" defaultValue={['Wren']} onValueChange={change} />)
    const field = screen.getByRole('textbox')
    fireEvent.change(field, { target: { value: 'さぎ' } })
    fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 })
    fireEvent.change(field, { target: { value: '' } })
    fireEvent.keyDown(field, { key: 'Backspace', repeat: true })
    expect(change).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: 'Backspace' })
    expect(change).toHaveBeenCalledWith([])
  })
})

describe('video player', () => {
  const film = () => document.querySelector('video') as HTMLVideoElement
  const lasts = (seconds: number) => {
    Object.defineProperty(film(), 'duration', { configurable: true, value: seconds })
    fireEvent.durationChange(film())
  }

  it('still works when the page brings its own ref and events', () => {
    const ref = createRef<HTMLVideoElement>()
    const saved = vi.fn()
    render(<VideoPlayer ref={ref} src="walk.mp4" title="Walk" onTimeUpdate={saved} onPlay={saved} />)
    expect(ref.current).toBe(film())
    lasts(90)
    film().currentTime = 65
    fireEvent.timeUpdate(film())
    fireEvent.play(film())
    expect(saved).toHaveBeenCalledTimes(2)
    expect(screen.getByText('1:05')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
  })

  it('moves five seconds for one arrow key on the position slider', () => {
    render(<VideoPlayer src="walk.mp4" title="Walk" />)
    lasts(90)
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Position' }), { key: 'ArrowRight' })
    expect(film().currentTime).toBe(5)
  })

  it('turns the sound on again after it was dragged to nothing', () => {
    render(<VideoPlayer src="walk.mp4" title="Walk" />)
    film().volume = 0
    film().muted = true
    fireEvent.volumeChange(film())
    fireEvent.click(screen.getByRole('button', { name: 'Sound on' }))
    expect([film().volume, film().muted]).toEqual([0.5, false])
  })

  it('starts the next film clean and shows no end for a live one', () => {
    render(<VideoPlayer src="walk.mp4" title="Walk" />)
    lasts(90)
    fireEvent.play(film())
    fireEvent.error(film())
    expect(screen.getByRole('alert')).toBeTruthy()
    fireEvent(film(), new Event('emptied'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
    lasts(Number.POSITIVE_INFINITY)
    expect(screen.queryByText(/\/ 0:00/)).toBeNull()
  })
})
