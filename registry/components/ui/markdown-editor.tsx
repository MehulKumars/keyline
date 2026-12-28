'use client'

import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'
import {
  CodeIcon,
  LinkSimpleIcon,
  ListBulletsIcon,
  ListChecksIcon,
  ListNumbersIcon,
  QuotesIcon,
  TextBIcon,
  TextHTwoIcon,
  TextItalicIcon,
} from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useDeferredValue, useRef, useState } from 'react'
import { Markdown, type MarkdownProps } from '@/components/ui/markdown'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ToolbarButton, ToolbarSeparator } from '@/components/ui/toolbar'
import { cn } from '@/lib/cn'

/** Types into the field the way a person would, so Ctrl Z takes it back like any other typing. */
function type(field: HTMLTextAreaElement, start: number, end: number, text: string) {
  field.focus()
  field.setSelectionRange(start, end)
  const done = text ? document.execCommand?.('insertText', false, text) : document.execCommand?.('delete')
  if (done) return
  field.setRangeText(text, start, end, 'end')
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

/** Puts marks around the selection, or takes them away when they are already there. */
function wrap(field: HTMLTextAreaElement, mark: string, sample: string) {
  const { selectionStart: a, selectionEnd: b, value } = field
  const size = mark.length
  const picked = value.slice(a, b)
  if (value.slice(a - size, a) === mark && value.slice(b, b + size) === mark) {
    type(field, a - size, b + size, picked)
    field.setSelectionRange(a - size, b - size)
    return
  }
  // Spaces at the ends stay outside, or the marks would not count.
  const lead = picked.length - picked.trimStart().length
  const inner = picked.trim() || sample
  const tail = picked.trim() ? picked.slice(lead + inner.length) : ''
  type(field, a, b, `${picked.slice(0, lead)}${mark}${inner}${mark}${tail}`)
  field.setSelectionRange(a + lead + size, a + lead + size + inner.length)
}

const LEAD = /^(\s*)(#{1,6} |> |[-*+] \[[ xX]\] |[-*+] |\d+[.)] )?/

/** Gives every selected line the same start. Choosing the one it has takes it away. */
function lead(field: HTMLTextAreaElement, make: (n: number) => string, has: RegExp) {
  const { selectionStart: a, selectionEnd: b, value } = field
  const from = value.lastIndexOf('\n', a - 1) + 1
  const to = value.indexOf('\n', b) < 0 ? value.length : value.indexOf('\n', b)
  const lines = value.slice(from, to).split('\n')
  const on = lines.every((line) => has.test(line))
  const next = lines
    .map((line, i) => line.replace(LEAD, (_, space: string) => space + (on ? '' : make(i))))
    .join('\n')
  type(field, from, to, next)
  if (a === b) {
    const caret = Math.max(from, a + next.length - (to - from))
    field.setSelectionRange(caret, caret)
  } else field.setSelectionRange(from, from + next.length)
}

function link(field: HTMLTextAreaElement) {
  const { selectionStart: a, selectionEnd: b, value } = field
  const words = value.slice(a, b) || 'link text'
  type(field, a, b, `[${words}](https://)`)
  const url = a + words.length + 3
  field.setSelectionRange(url, url + 8)
}

const TOOLS = [
  { name: 'Heading', Icon: TextHTwoIcon, run: (f) => lead(f, () => '## ', /^\s*#{1,6} /) },
  { name: 'Bold', key: 'b', Icon: TextBIcon, run: (f) => wrap(f, '**', 'bold text') },
  { name: 'Italic', key: 'i', Icon: TextItalicIcon, run: (f) => wrap(f, '_', 'italic text') },
  { name: 'Code', key: 'e', Icon: CodeIcon, run: (f) => wrap(f, '`', 'code') },
  { name: 'Link', key: 'k', Icon: LinkSimpleIcon, run: link },
  null,
  {
    name: 'Bulleted list',
    key: '8',
    Icon: ListBulletsIcon,
    run: (f) => lead(f, () => '- ', /^\s*[-*+] (?!\[)/),
  },
  {
    name: 'Numbered list',
    key: '7',
    Icon: ListNumbersIcon,
    run: (f) => lead(f, (n) => `${n + 1}. `, /^\s*\d+[.)] /),
  },
  {
    name: 'Task list',
    key: '9',
    Icon: ListChecksIcon,
    run: (f) => lead(f, () => '- [ ] ', /^\s*[-*+] \[[ xX]\] /),
  },
  { name: 'Quote', Icon: QuotesIcon, run: (f) => lead(f, () => '> ', /^\s*> /) },
] satisfies ({
  name: string
  key?: string
  Icon: typeof TextBIcon
  run: (field: HTMLTextAreaElement) => void
} | null)[]

/** Enter in a list starts the next item. Enter in an empty item leaves the list. */
function nextItem(field: HTMLTextAreaElement) {
  const { selectionStart: at, selectionEnd, value } = field
  if (at !== selectionEnd) return false
  const from = value.lastIndexOf('\n', at - 1) + 1
  const line = value.slice(from, at)
  const found = /^(\s*)(?:([-*+])|(\d+)([.)]))( \[[ xX]\])? /.exec(line) ?? /^(\s*)(>) /.exec(line)
  if (!found) return false
  if (line.length === found[0].length) type(field, from, at, '')
  else {
    const mark = found[2] ?? `${Number(found[3]) + 1}${found[4]}`
    type(field, at, at, `\n${found[1]}${mark}${found[5] ? ' [ ]' : ''} `)
  }
  return true
}

export interface MarkdownEditorProps {
  value: string
  onValueChange: (value: string) => void
  /** Names the field for people who cannot see it. Not needed inside a Field with a label. */
  label?: string
  placeholder?: string
  disabled?: boolean
  /** Shown in the preview while there is no text. */
  emptyPreview?: ReactNode
  /** A line below the text: SaveStatus, a count, the buttons. */
  footer?: ReactNode
  /** Goes to the preview, for example `renderCode` or `images`. */
  preview?: Omit<MarkdownProps, 'source' | 'onSourceChange'>
  className?: string
}

/** Writing and result side by side when there is room, otherwise one at a time. */
export function MarkdownEditor({
  value,
  onValueChange,
  label,
  placeholder,
  disabled,
  emptyPreview = 'Nothing written yet.',
  footer,
  preview,
  className,
}: MarkdownEditorProps) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [view, setView] = useState('write')
  // Typing stays quick in long texts: the preview may be a moment late.
  const shown = useDeferredValue(value)

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (nextItem(e.currentTarget)) e.preventDefault()
      return
    }
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return
    const digit = /^Digit(\d)$/.exec(e.code)?.[1]
    const tool = TOOLS.find((t) => t?.key && (e.shiftKey ? t.key === digit : t.key === e.key.toLowerCase()))
    if (!tool || (!e.shiftKey && digit)) return
    e.preventDefault()
    tool.run(e.currentTarget)
  }

  return (
    <div
      data-slot="markdown-editor"
      className={cn(
        '@container w-full min-w-0 overflow-hidden rounded-lg border border-input bg-background',
        'has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-ring has-[textarea:focus-visible]:-outline-offset-1',
        disabled && 'opacity-55',
        className,
      )}
    >
      <div className="flex @3xl:flex-row flex-col border-b">
        <div className="@3xl:hidden border-b p-1.5">
          <ToggleGroup
            aria-label="View"
            value={[view]}
            onValueChange={(next) => setView(next[0] as string)}
            className="w-full"
          >
            <ToggleGroupItem value="write">Write</ToggleGroupItem>
            <ToggleGroupItem value="preview">Preview</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <ToolbarPrimitive.Root
          aria-label="Formatting"
          disabled={disabled}
          className={cn(
            'no-scrollbar @3xl:flex min-w-0 items-center gap-0.5 overflow-x-auto p-1 [--outer-radius:var(--radius-lg)]',
            view === 'preview' ? 'hidden' : 'flex',
          )}
        >
          {TOOLS.map((tool, i) =>
            tool ? (
              <ToolbarButton
                key={tool.name}
                aria-label={tool.name}
                aria-keyshortcuts={
                  tool.key && `Control+${/\d/.test(tool.key) ? 'Shift+' : ''}${tool.key.toUpperCase()}`
                }
                title={
                  tool.key
                    ? `${tool.name} (Ctrl ${/\d/.test(tool.key) ? 'Shift ' : ''}${tool.key.toUpperCase()})`
                    : tool.name
                }
                // The text keeps its focus and selection while a tool is pressed.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => field.current && tool.run(field.current)}
                className="text-muted-foreground hover:text-foreground"
              >
                <tool.Icon />
              </ToolbarButton>
            ) : (
              <ToolbarSeparator key={i} />
            ),
          )}
        </ToolbarPrimitive.Root>
      </div>
      <div className="grid @3xl:grid-cols-2">
        <Textarea
          ref={field}
          aria-label={label}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={12}
          className={cn(
            '@3xl:block max-h-[32rem] min-h-64 rounded-none border-0 bg-transparent px-4 py-3.5 leading-relaxed focus-visible:outline-none',
            view === 'preview' && 'hidden',
          )}
        />
        <section
          aria-label="Preview"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
          tabIndex={0}
          className={cn(
            '@3xl:block max-h-[32rem] min-h-64 min-w-0 overflow-y-auto @3xl:border-l px-4 py-3.5 -outline-offset-2',
            view === 'write' && 'hidden',
          )}
        >
          {shown.trim() ? (
            <Markdown source={shown} {...preview} />
          ) : (
            <p className="text-muted-foreground text-sm">{emptyPreview}</p>
          )}
        </section>
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-sm">
          {footer}
        </div>
      )}
    </div>
  )
}
