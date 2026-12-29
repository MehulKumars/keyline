import './setup'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ShortcutSheet } from '@/components/ui/shortcut-sheet'
import { Toaster, toast } from '@/components/ui/toast'
import { type Hotkey, keyNames, useHotkeys } from '@/hooks/use-hotkeys'

const press = (key: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.body, { key, ...init })

function Keys({ list }: { list: Hotkey[] }) {
  useHotkeys(list)
  return <input aria-label="Words" />
}

function Outer({ shell, inner }: { shell: () => void; inner: () => void }) {
  useHotkeys([{ keys: 'e', run: shell }])
  return <Keys list={[{ keys: 'e', run: inner }]} />
}

describe('hotkeys', () => {
  it('runs single keys, combinations and sequences', () => {
    const ran: string[] = []
    const add = (name: string) => () => ran.push(name)
    render(
      <Keys
        list={[
          { keys: 'c', run: add('c') },
          { keys: 'shift+v', run: add('V') },
          { keys: 'mod+k', run: add('k'), anywhere: true },
          { keys: 'g i', run: add('inbox') },
          { keys: 'i', run: add('i') },
          { keys: '?', run: add('?') },
        ]}
      />,
    )
    press('c')
    press('V', { shiftKey: true })
    press('k', { ctrlKey: true })
    press('g')
    press('i')
    press('i')
    press('?', { shiftKey: true })
    expect(ran).toEqual(['c', 'V', 'k', 'inbox', 'i', '?'])
  })
  it('is quiet while someone types, except for what may run anywhere', () => {
    const plain = vi.fn()
    const anywhere = vi.fn()
    render(
      <Keys
        list={[
          { keys: 'c', run: plain },
          { keys: 'mod+k', run: anywhere, anywhere: true },
        ]}
      />,
    )
    fireEvent.keyDown(screen.getByLabelText('Words'), { key: 'c' })
    fireEvent.keyDown(screen.getByLabelText('Words'), { key: 'k', ctrlKey: true })
    expect(plain).not.toHaveBeenCalled()
    expect(anywhere).toHaveBeenCalledOnce()
  })
  it('goes on while a toast is showing, and stops for a dialog', async () => {
    const run = vi.fn()
    render(
      <>
        <Keys list={[{ keys: 'c', run }]} />
        <Toaster />
      </>,
    )
    act(() => void toast('Saved'))
    await screen.findByText('Saved')
    press('c')
    expect(run).toHaveBeenCalledOnce()
    render(<div role="dialog">Really?</div>)
    press('c')
    expect(run).toHaveBeenCalledOnce()
  })
  it('lets a screen take over a key from the shell around it, also when both come at once', () => {
    const shell = vi.fn()
    const screenKey = vi.fn()
    render(<Outer shell={shell} inner={screenKey} />)
    press('e')
    expect(screenKey).toHaveBeenCalledOnce()
    expect(shell).not.toHaveBeenCalled()
  })
  it('works beside a list box that is part of the page', () => {
    const run = vi.fn()
    render(
      <>
        <Keys list={[{ keys: 'e', run }]} />
        <div role="listbox" tabIndex={0} aria-label="Messages" />
      </>,
    )
    press('e')
    expect(run).toHaveBeenCalledOnce()
  })
  it('forgets the first key of a sequence after a while', () => {
    vi.useFakeTimers()
    const run = vi.fn()
    render(<Keys list={[{ keys: 'g i', run }]} />)
    press('g')
    vi.advanceTimersByTime(3000)
    press('i')
    expect(run).not.toHaveBeenCalled()
    vi.useRealTimers()
  })
  it('names the keys for the machine', () => {
    expect(keyNames('mod+shift+k', true)).toEqual(['⌘', '⇧', 'K'])
    expect(keyNames('mod+shift+k', false)).toEqual(['Ctrl', 'Shift', 'K'])
    expect(keyNames('g i', false)).toEqual(['G', 'then', 'I'])
  })
  it('lists what is registered in the sheet', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Keys
          list={[
            { keys: 'g i', label: 'Open the inbox', group: 'Go to', run: () => {} },
            { keys: 'q', run: () => {} },
            { keys: 'z', label: 'Not now', disabled: true, run: () => {} },
          ]}
        />
        <ShortcutSheet />
      </>,
    )
    press('?')
    const sheet = await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })
    expect(within(sheet).getByText('Open the inbox')).toBeTruthy()
    expect(within(sheet).queryByText('Not now')).toBeNull()
    await user.type(within(sheet).getByLabelText('Search shortcuts'), 'nothing like it')
    expect(within(sheet).getByText(/No shortcut for that/)).toBeTruthy()
  })
})
