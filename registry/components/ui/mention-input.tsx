'use client'

import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { type ComponentProps, type ReactNode, type Ref, useId, useMemo, useRef, useState } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'
import { menuStyles } from '@/lib/menu-styles'

export interface MentionItem {
  id: string
  /** What is written into the text after the sign. */
  label: string
  /** Tells two with the same name apart: a role, a number, a place. */
  detail?: ReactNode
  /** An Avatar at size xs, or an icon. */
  icon?: ReactNode
  /** More words that find it. */
  keywords?: string
}

export interface MentionSource {
  /** The sign that opens the list. */
  trigger: '@' | '#' | '/' | ':'
  /** What the list holds, for example "People". */
  name: string
  items: MentionItem[]
}

export interface Mention {
  trigger: string
  id: string
  label: string
  /** Where it starts in the text, counting the sign. */
  start: number
  end: number
}

const isWord = (ch: string | undefined) => !!ch && /[\p{L}\p{N}_]/u.test(ch)

/** Every known name in the text, in order. The longest name wins, so "@Ana Lima" is never read as "@Ana". */
export function findMentions(text: string, sources: MentionSource[]): Mention[] {
  const found: Mention[] = []
  for (let i = 0; i < text.length; i++) {
    const source = sources.find((s) => s.trigger === text[i])
    if (!source || isWord(text[i - 1])) continue
    let best: MentionItem | undefined
    for (const item of source.items) {
      if (item.label.length <= (best?.label.length ?? 0) || !text.startsWith(item.label, i + 1)) continue
      if (!isWord(text[i + 1 + item.label.length])) best = item
    }
    if (!best) continue
    const end = i + 1 + best.label.length
    found.push({ trigger: source.trigger, id: best.id, label: best.label, start: i, end })
    i = end - 1
  }
  return found
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Names that start with what was typed come first, then names with a later word that does. */
function search(items: MentionItem[], query: string, most: number) {
  const q = fold(query)
  if (!q) return items.slice(0, most)
  const rank = (item: MentionItem) => {
    const label = fold(item.label)
    if (label.startsWith(q)) return 0
    if (` ${label.replace(/[^\p{L}\p{N}]+/gu, ' ')}`.includes(` ${q}`)) return 1
    return fold(item.keywords ?? '').includes(q) ? 2 : 3
  }
  return items
    .map((item) => ({ item, at: rank(item) }))
    .filter((x) => x.at < 3)
    .sort((a, b) => a.at - b.at)
    .slice(0, most)
    .map((x) => x.item)
}

interface Open {
  source: MentionSource
  start: number
  query: string
}

export interface MentionInputProps
  extends Omit<ComponentProps<'textarea'>, 'value' | 'defaultValue' | 'onChange' | 'ref'> {
  ref?: Ref<HTMLTextAreaElement>
  value: string
  /** The text, and who or what is named in it now. */
  onValueChange: (value: string, mentions: Mention[]) => void
  sources: MentionSource[]
  /** How many suggestions to show at most. */
  most?: number
}

/** A growing text field. Typing @ or # opens a list at the caret; the rest of the keyboard stays as it was. */
export function MentionInput({
  ref,
  value,
  onValueChange,
  sources,
  most = 6,
  rows = 3,
  className,
  onKeyDown,
  onBlur,
  ...props
}: MentionInputProps) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement | null>(null)
  const mirror = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<Open | null>(null)
  const [active, setActive] = useState(0)

  const mentions = useMemo(() => findMentions(value, sources), [value, sources])
  const matches = open ? search(open.source.items, open.query, most) : []
  const chosen = Math.min(active, matches.length - 1)

  /** Looks back from the caret for a sign that starts a word. */
  const look = (text: string, caret: number) => {
    const from = Math.max(0, caret - 40)
    for (let i = caret - 1; i >= from; i--) {
      if (text[i] === '\n') break
      const source = sources.find((s) => s.trigger === text[i])
      if (!source) continue
      if (isWord(text[i - 1])) break
      const query = text.slice(i + 1, caret)
      const complete = findMentions(text.slice(0, caret), sources).some((m) => m.start === i)
      // A space right after the sign, or words that match nothing, mean it was only a sign.
      if (/^\s/.test(query) || complete || (/\s/.test(query) && !search(source.items, query, 1).length)) break
      if (open?.start !== i || open.query !== query) setActive(0)
      return setOpen({ source, start: i, query })
    }
    setOpen(null)
  }

  const replace = (start: number, end: number, text: string) => {
    const el = field.current
    if (!el) return
    el.focus()
    el.setSelectionRange(start, end)
    // Goes in like typing, so undo takes it back.
    if (document.execCommand?.(text ? 'insertText' : 'delete', false, text)) return
    el.setRangeText(text, start, end, 'end')
    onValueChange(el.value, findMentions(el.value, sources))
  }

  const pick = (item: MentionItem | undefined) => {
    if (!open || !item) return
    const end = open.start + 1 + open.query.length
    const space = /^\s/.test(value.slice(end)) ? '' : ' '
    replace(open.start, end, `${open.source.trigger}${item.label}${space}`)
    setOpen(null)
  }

  /** The place of the sign on the screen, read from the copy of the text behind the field. */
  const anchor = {
    getBoundingClientRect: () => {
      const box = mirror.current
      const rect = box?.getBoundingClientRect() ?? new DOMRect()
      if (!box || !open) return rect
      const range = document.createRange()
      let left = open.start
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        const node = walk.currentNode as Text
        if (left < node.length) {
          range.setStart(node, left)
          range.setEnd(node, left + 1)
          return range.getBoundingClientRect?.() ?? rect
        }
        left -= node.length
      }
      return rect
    },
  }

  let last = 0
  const text = 'wrap-break-word col-start-1 row-start-1 whitespace-pre-wrap px-3 py-2 text-sm'
  return (
    <div data-slot="mention-input" className={cn('relative isolate grid w-full min-w-0', className)}>
      {/* The same text again, unseen. It sets the height, draws the marks and tells where the caret is. */}
      <div
        ref={mirror}
        aria-hidden
        style={{ minHeight: `calc(${rows}lh + 1rem + 2px)` }}
        className={cn(
          text,
          'pointer-events-none -z-10 rounded-md border border-transparent text-transparent',
        )}
      >
        {mentions.map((m) => {
          const before = value.slice(last, m.start)
          last = m.end
          return (
            <span key={m.start}>
              {before}
              <span className="rounded-xs bg-brand-soft shadow-[0_0_0_2px_var(--brand-soft)]">
                {value.slice(m.start, m.end)}
              </span>
            </span>
          )
        })}
        {`${value.slice(last)} `}
      </div>
      <textarea
        {...props}
        ref={(el) => {
          field.current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) ref.current = el
        }}
        rows={rows}
        value={value}
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={matches.length > 0}
        aria-controls={matches.length ? id : undefined}
        aria-activedescendant={matches.length ? `${id}-${chosen}` : undefined}
        onChange={(e) => {
          onValueChange(e.target.value, findMentions(e.target.value, sources))
          look(e.target.value, e.target.selectionStart)
        }}
        onSelect={(e) => {
          const { selectionStart, selectionEnd } = e.currentTarget
          // Moving the caret out of the name closes the list. It never opens one by itself.
          if (open && (selectionStart !== selectionEnd || selectionStart <= open.start)) setOpen(null)
        }}
        onBlur={(e) => {
          setOpen(null)
          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          const { selectionStart: at, selectionEnd } = e.currentTarget
          if (e.nativeEvent.isComposing) return
          if (matches.length) {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
            if (step) {
              e.preventDefault()
              return setActive((chosen + step + matches.length) % matches.length)
            }
            if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault()
              return pick(matches[chosen])
            }
            if (e.key === 'Escape') {
              // Only the list closes, not the dialog around it.
              e.preventDefault()
              e.stopPropagation()
              return setOpen(null)
            }
          }
          const whole = at === selectionEnd && mentions.find((m) => m.end === at)
          if (e.key === 'Backspace' && whole && !e.metaKey) {
            e.preventDefault()
            return replace(whole.start, whole.end, '')
          }
          onKeyDown?.(e)
        }}
        className={cn(controlClass, text, 'size-full resize-none overflow-hidden bg-transparent')}
      />
      <PopoverPrimitive.Root open={matches.length > 0} onOpenChange={(next) => !next && setOpen(null)}>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner anchor={anchor} align="start" sideOffset={6} className="z-50">
            <PopoverPrimitive.Popup
              initialFocus={false}
              finalFocus={false}
              data-slot="mention-list"
              className={cn(menuStyles.popup, 'w-72 max-w-[calc(100vw-1rem)]')}
            >
              <p id={`${id}-name`} className={menuStyles.label}>
                {open?.source.name}
              </p>
              <div role="listbox" id={id} aria-labelledby={`${id}-name`}>
                {matches.map((item, i) => (
                  // biome-ignore lint/a11y/useKeyWithClickEvents: the keys are handled by the field, which keeps focus
                  // biome-ignore lint/a11y/useFocusableInteractive: named by aria-activedescendant instead
                  <div
                    key={item.id}
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={i === chosen}
                    data-highlighted={i === chosen || undefined}
                    onPointerMove={() => i !== chosen && setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(item)}
                    className={menuStyles.item}
                  >
                    {item.icon}
                    <span className="min-w-0 truncate">{item.label}</span>
                    {item.detail && (
                      <span className="ml-auto max-w-1/2 shrink-0 truncate pl-3 text-muted-foreground text-xs">
                        {item.detail}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  )
}
