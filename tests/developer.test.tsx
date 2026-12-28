import { createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { JsonView, jsonPath } from '@/components/ui/json-view'
import { checkKeyValues, type KeyValue, KeyValues, parseEnv } from '@/components/ui/key-values'
import { type LogLine, LogViewer, visibleRows } from '@/components/ui/log-viewer'
import { ResizablePanels } from '@/components/ui/resizable-panels'

const copied = vi.fn(async (_text: string) => {})

beforeEach(() => {
  copied.mockClear()
  localStorage.clear()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: copied }, configurable: true })
})
afterEach(() => vi.unstubAllGlobals())

describe('a pasted .env', () => {
  it('reads quotes, comments, export and several lines', () => {
    const text = [
      '# the harbour',
      'HOST=10.0.4.12 # inside',
      'export PORT = 5432',
      'COLOUR=#1a7f5a',
      'EMPTY=',
      'LATER= # to do',
      'NAME="Low # Tide" # quoted',
      "RAW='a\\nb'",
      'LINES="one\\ntwo \\"three\\" C:\\\\new"',
      'KEY="-----BEGIN',
      'abc=',
      '-----END"',
      'not a line',
      'URL=https://x.example/?a=b',
    ].join('\r\n')
    expect(Object.fromEntries(parseEnv(text).map(({ name, value }) => [name, value]))).toEqual({
      HOST: '10.0.4.12',
      PORT: '5432',
      COLOUR: '#1a7f5a',
      EMPTY: '',
      LATER: '',
      NAME: 'Low # Tide',
      RAW: 'a\\nb',
      LINES: 'one\ntwo "three" C:\\new',
      KEY: '-----BEGIN\r\nabc=\r\n-----END',
      URL: 'https://x.example/?a=b',
    })
    expect(parseEnv('https://x.example/?a=b')).toEqual([])
  })

  it('replaces names that are there, and the last of two wins', async () => {
    let now: KeyValue[] = []
    function Editor() {
      const [value, setValue] = useState<KeyValue[]>([
        { id: 'a', name: 'HOST', value: 'old' },
        { id: 'b', name: '', value: '' },
      ])
      now = value
      return <KeyValues label="Variables" value={value} onValueChange={setValue} />
    }
    render(<Editor />)
    const box = screen.getByLabelText('Name 2')
    const paste = createEvent.paste(box, { clipboardData: { getData: () => 'HOST=new\nPORT=1\nPORT=2' } })
    fireEvent(box, paste)
    expect(paste.defaultPrevented).toBe(true)
    expect(now.map(({ name, value }) => `${name}=${value}`)).toEqual(['HOST=new', 'PORT=2'])
  })

  it('names what is wrong with a row', () => {
    const wrong = checkKeyValues(
      ['HOST', 'HOST', '2FA', 'MY-KEY', ''].map((name, i) => ({ id: String(i), name, value: 'x' })),
    )
    expect(Object.keys(wrong)).toEqual(['1', '2', '3', '4'])
    expect(checkKeyValues([{ id: 'new', name: '', value: '' }])).toEqual({})
  })
})

describe('JSON view', () => {
  it('writes paths that work in code', () => {
    expect(jsonPath('order', 'items', false)).toBe('order.items')
    expect(jsonPath('order.items', '0', true)).toBe('order.items[0]')
    expect(jsonPath('order', 'x-id', false)).toBe('order["x-id"]')
    expect(jsonPath('order', '0', false)).toBe('order["0"]')
    expect(jsonPath('order', 'say "hi"', false)).toBe('order["say \\"hi\\""]')
  })

  it('copies the path of a row inside a list', async () => {
    render(<JsonView name="order" defaultDepth={3} value={{ items: [{ 'unit-price': 3 }] }} />)
    fireEvent.click(screen.getByLabelText('Copy the path order.items[0]["unit-price"]'))
    await waitFor(() => expect(copied).toHaveBeenCalledWith('order.items[0]["unit-price"]'))
  })
})

describe('log viewer', () => {
  it('draws only the rows in view, with some spare', () => {
    expect(visibleRows(5000, 0, 480)).toEqual([0, 33])
    expect(visibleRows(5000, 24_000, 480)).toEqual([988, 1033])
    expect(visibleRows(5000, 5000 * 24 - 480, 480)).toEqual([4968, 5000])
    expect(visibleRows(3, 0, 480)).toEqual([0, 3])
    expect(visibleRows(0, 0, 480)).toEqual([0, 0])
    // Scrolled further than a list that just became short.
    expect(visibleRows(20, 24_000, 480)).toEqual([8, 20])
  })

  it('finds rows of different heights', () => {
    // Row 50 is wrapped over 100 lines.
    const starts = Array.from({ length: 201 }, (_, i) => i * 24 + (i > 50 ? 99 * 24 : 0))
    expect(visibleRows(200, 60 * 24, 240, starts)).toEqual([38, 63])
    expect(visibleRows(200, 160 * 24, 240, starts)).toEqual([49, 84])
  })

  const lines: LogLine[] = Array.from({ length: 1000 }, (_, i) => ({
    text: `line ${i + 1}`,
    level: i % 2 ? 'error' : 'info',
  }))
  const chosen = () =>
    screen.getAllByRole('option', { selected: true }).map((row) => row.getAttribute('data-line'))

  it('chooses with the arrow keys, more with Shift, and copies only those', async () => {
    render(<LogViewer label="api" lines={lines} />)
    const list = screen.getByRole('listbox')
    fireEvent.keyDown(list, { key: 'c', ctrlKey: true })
    expect(copied).not.toHaveBeenCalled()

    fireEvent.keyDown(list, { key: 'ArrowDown' })
    expect(chosen()).toEqual(['0'])
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    fireEvent.keyDown(list, { key: 'ArrowDown', shiftKey: true })
    fireEvent.keyDown(list, { key: 'ArrowDown', shiftKey: true })
    expect(chosen()).toEqual(['1', '2', '3'])
    const active = document.getElementById(list.getAttribute('aria-activedescendant') ?? '')
    expect(active?.dataset.line).toBe('3')
    screen.getByText('3 lines chosen', { selector: '[role=status]' })

    // Back over the line where it began.
    for (let i = 0; i < 3; i++) fireEvent.keyDown(list, { key: 'ArrowUp', shiftKey: true })
    expect(chosen()).toEqual(['0', '1'])
    fireEvent.keyDown(list, { key: 'c', ctrlKey: true })
    expect(copied).toHaveBeenCalledWith('INFO line 1\nERROR line 2')
    await screen.findByText('2 lines copied', { selector: '[role=status]' })

    fireEvent.keyDown(list, { key: 'Escape' })
    expect(screen.queryAllByRole('option', { selected: true })).toEqual([])
  })

  it('steps over lines whose level is hidden and leaves them out of the copy', () => {
    render(<LogViewer label="api" lines={lines} />)
    fireEvent.click(screen.getByRole('button', { name: /Errors/ }))
    const list = screen.getByRole('listbox')
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    fireEvent.keyDown(list, { key: 'ArrowDown', shiftKey: true })
    expect(chosen()).toEqual(['1', '3'])
    fireEvent.keyDown(list, { key: 'c', metaKey: true })
    expect(copied).toHaveBeenCalledWith('ERROR line 2\nERROR line 4')
  })
})

describe('resizable panels', () => {
  const size = () => Number(screen.getByRole('separator').getAttribute('aria-valuenow'))
  const press = (key: string, shiftKey = false) =>
    fireEvent.keyDown(screen.getByRole('separator'), { key, shiftKey })

  it('stays between min and max', () => {
    render(
      <ResizablePanels label="Width" defaultSize={30} min={20} max={50}>
        <p>List</p>
        <p>Detail</p>
      </ResizablePanels>,
    )
    press('ArrowRight')
    expect(size()).toBe(32)
    for (let i = 0; i < 5; i++) press('ArrowRight', true)
    expect(size()).toBe(50)
    for (let i = 0; i < 9; i++) press('ArrowLeft', true)
    expect(size()).toBe(20)
    press('End')
    expect(size()).toBe(50)
    press('Home')
    expect(size()).toBe(20)
    press('Enter')
    expect(size()).toBe(20)
    press('ArrowDown')
    expect(size()).toBe(20)
  })

  it('folds, opens at the old size, and remembers it', () => {
    const panels = (
      <ResizablePanels label="Width" defaultSize={30} min={20} max={50} collapsible storageKey="t">
        <p>List</p>
        <p>Detail</p>
      </ResizablePanels>
    )
    const { unmount } = render(panels)
    press('ArrowRight')
    press('Enter')
    expect(size()).toBe(0)
    press('Enter')
    expect(size()).toBe(32)
    unmount()
    render(panels)
    expect(size()).toBe(32)
  })
})
