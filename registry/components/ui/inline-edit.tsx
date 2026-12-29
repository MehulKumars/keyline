'use client'

import { type ComponentProps, type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface InlineEditProps
  extends Omit<ComponentProps<'textarea'>, 'value' | 'defaultValue' | 'onChange' | 'children' | 'rows'> {
  value: string
  /** Called once, when the person is done: Enter or leaving the field. Not on every letter. */
  onValueChange: (value: string) => void
  /** What is being written, such as "Title". */
  label: string
  /** Enter starts a new line and Ctrl or Cmd Enter saves. */
  multiline?: boolean
  /** Allows saving nothing. Otherwise the old text comes back. */
  allowEmpty?: boolean
}

/** Text that can be changed where it stands. It looks like the text around it and grows with it. */
export function InlineEdit({
  value,
  onValueChange,
  label,
  multiline,
  allowEmpty,
  className,
  onKeyDown,
  onBlur,
  ...props
}: InlineEditProps) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState(value)
  const [from, setFrom] = useState(value)
  // Changed from outside while nobody was writing here.
  if (from !== value) {
    setFrom(value)
    setDraft(value)
  }

  // `field-sizing: content` does this without script, but not in every browser yet.
  // biome-ignore lint/correctness/useExhaustiveDependencies: measured again for every new text
  useLayoutEffect(() => {
    const el = field.current
    if (!el || CSS.supports?.('field-sizing', 'content')) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [draft])

  const save = () => {
    const next = multiline ? draft.trimEnd() : draft.replace(/\s+/g, ' ').trim()
    if (!next && !allowEmpty) return setDraft(value)
    setDraft(next)
    if (next !== value) onValueChange(next)
  }

  const keys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    if (event.key === 'Enter' && (!multiline || event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      field.current?.blur()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      // Kept from the dialog around it: the first Escape only takes back the words.
      event.stopPropagation()
      setDraft(value)
      requestAnimationFrame(() => field.current?.blur())
    }
  }

  return (
    <textarea
      ref={field}
      data-slot="inline-edit"
      aria-label={label}
      rows={1}
      spellCheck
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={keys}
      onBlur={(event) => {
        onBlur?.(event)
        save()
      }}
      className={cn(
        'field-sizing-content block w-full resize-none overflow-hidden rounded-sm bg-transparent outline-none',
        '-mx-1.5 -my-0.5 box-content px-1.5 py-0.5 placeholder:text-muted-foreground',
        'transition-colors duration-quick hover:bg-muted focus:bg-transparent focus-visible:ring-1 focus-visible:ring-input',
        className,
      )}
      {...props}
    />
  )
}
