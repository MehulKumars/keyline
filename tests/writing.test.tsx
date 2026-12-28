import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { CommentThread } from '@/components/blocks/comment-thread'
import { MarkdownEditor } from '@/components/ui/markdown-editor'
import { findMentions, MentionInput, type MentionSource } from '@/components/ui/mention-input'
import { SaveStatus } from '@/components/ui/save-status'
import { diffText } from '@/components/ui/version-history'

vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)

function Editor({ start = '' }) {
  const [text, setText] = useState(start)
  return <MarkdownEditor label="Text" value={text} onValueChange={setText} />
}
const field = (name: string) => screen.getByRole<HTMLTextAreaElement>('textbox', { name })

describe('markdown editor', () => {
  it('makes the selection bold and takes it back, keeping it selected', () => {
    render(<Editor start="one two" />)
    const el = field('Text')
    el.setSelectionRange(4, 7)
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }))
    expect(el.value).toBe('one **two**')
    expect(el.value.slice(el.selectionStart, el.selectionEnd)).toBe('two')
    fireEvent.keyDown(el, { key: 'b', ctrlKey: true })
    expect(el.value).toBe('one two')
  })

  it('numbers the selected lines', () => {
    render(<Editor start={'a\n- b'} />)
    const el = field('Text')
    el.setSelectionRange(0, 5)
    fireEvent.click(screen.getByRole('button', { name: 'Numbered list' }))
    expect(el.value).toBe('1. a\n2. b')
  })

  it('goes on with a list on Enter and leaves it from an empty item', () => {
    render(<Editor start="- [x] a" />)
    const el = field('Text')
    el.setSelectionRange(7, 7)
    fireEvent.keyDown(el, { key: 'Enter' })
    expect(el.value).toBe('- [x] a\n- [ ] ')
    fireEvent.keyDown(el, { key: 'Enter' })
    expect(el.value).toBe('- [x] a\n')
  })
})

const SOURCES: MentionSource[] = [
  {
    trigger: '@',
    name: 'People',
    items: [
      { id: '1', label: 'Ana' },
      { id: '2', label: 'Ana Lima' },
      { id: '3', label: 'Inès Moreau' },
    ],
  },
]

function Note({ changed }: { changed: (ids: string[]) => void }) {
  const [text, setText] = useState('')
  return (
    <MentionInput
      aria-label="Note"
      value={text}
      sources={SOURCES}
      onValueChange={(next, mentions) => {
        setText(next)
        changed(mentions.map((m) => m.id))
      }}
    />
  )
}

describe('mention input', () => {
  it('takes the longest name and leaves mail addresses alone', () => {
    expect(findMentions('@Ana Lima, @Ana, me@Ana @Anabel', SOURCES).map((m) => m.id)).toEqual(['2', '1'])
  })

  it('finds a name without its accent, puts it in with Enter, and removes it whole', async () => {
    const changed = vi.fn()
    render(<Note changed={changed} />)
    const el = screen.getByRole<HTMLTextAreaElement>('combobox', { name: 'Note' })
    await userEvent.type(el, 'Hi @ine')
    expect(el.getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{Enter}')
    expect(el.value).toBe('Hi @Inès Moreau ')
    expect(changed).toHaveBeenLastCalledWith(['3'])
    await userEvent.keyboard('{Backspace}{Backspace}')
    expect(el.value).toBe('Hi ')
  })
})

describe('comment thread', () => {
  const comment = { id: 'a', author: { name: 'Ida' }, body: 'Hello', at: new Date(), mine: true }

  it('keeps the text when sending fails', async () => {
    render(<CommentThread comments={[comment]} onReply={() => Promise.reject(new Error('no'))} />)
    await userEvent.type(field('Reply'), 'Yes')
    await userEvent.keyboard('{Control>}{Enter}{/Control}')
    expect(await screen.findByText(/Not sent/)).toBeTruthy()
    expect(field('Reply').value).toBe('Yes')
  })

  it('deletes only after the time to undo', async () => {
    const gone = vi.fn()
    const { unmount } = render(<CommentThread comments={[comment]} onDelete={gone} />)
    const remove = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Your comment' }))
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    }
    await remove()
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByText('Hello')).toBeTruthy()
    await remove()
    expect(gone).not.toHaveBeenCalled()
    unmount()
    expect(gone).toHaveBeenCalledExactlyOnceWith('a')
  })
})

describe('save status', () => {
  it('does not blink for a quick save', () => {
    vi.useFakeTimers()
    const { container } = render(<SaveStatus state="saving" />)
    expect(container.textContent).toBe('Saved')
    act(() => vi.advanceTimersByTime(600))
    expect(container.textContent).toBe('Saving')
    vi.useRealTimers()
  })
})

describe('comparing two texts', () => {
  const lines = (a: string, b: string) =>
    diffText(a, b, 1).map((h) => [h.oldStart, h.newStart, h.lines.map((l) => l.type[0] + l.text).join(' ')])

  it('keeps what did not change and numbers both sides', () => {
    expect(lines('a\nb\nc\nd\ne\nf\ng', 'a\nB\nc\nd\ne\nf\nx\ng')).toEqual([
      [1, 1, 'sa rb aB sc'],
      [6, 6, 'sf ax sg'],
    ])
    expect(lines('a\nb', 'a\nb\n')).toEqual([])
    expect(lines('a\na', 'a\na\na')).toEqual([[2, 2, 'sa aa']])
  })

  it('stays quick when everything changed in a long text', () => {
    const text = (mark: string) => Array.from({ length: 6000 }, (_, i) => `${mark}${i}`).join('\n')
    const start = performance.now()
    expect(diffText(text('a'), text('b'))[0]?.lines).toHaveLength(12000)
    expect(performance.now() - start).toBeLessThan(1500)
  })
})
