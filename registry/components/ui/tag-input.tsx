'use client'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import { XIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface TagInputProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[]) => void
  /** Say why a tag is refused, in a sentence. Return nothing when it is fine. */
  check?: (tag: string, tags: string[]) => string | undefined
  /** Most tags allowed. */
  max?: number
  /**
   * Sends every tag under this name in `FormData`. Put it here and not on the Field around it.
   * `onFormSubmit` of a Form does not see tags: keep them from `onValueChange`.
   */
  name?: string
  /** Needed when there is no FieldLabel. */
  'aria-label'?: string
  placeholder?: string
  disabled?: boolean
  className?: string
}

/** Splits pasted or typed text into tags and sorts out what cannot be added, with the reason. */
export function addTags(
  text: string,
  tags: string[],
  { check, max }: Pick<TagInputProps, 'check' | 'max'> = {},
) {
  const next = [...tags]
  const refused: { tag: string; reason: string }[] = []
  for (const tag of text.split(/[,;\n\t]/).map((t) => t.trim())) {
    if (!tag) continue
    const reason = next.some((t) => t.toLowerCase() === tag.toLowerCase())
      ? 'It is already in the list.'
      : max !== undefined && next.length >= max
        ? `The limit is ${max}. Remove one first.`
        : check?.(tag, next)
    if (reason) refused.push({ tag, reason })
    else next.push(tag)
  }
  return { tags: next, refused }
}

/** A list of short words or addresses the person makes up. Enter or a comma adds, Backspace removes. */
export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  check,
  max,
  name,
  placeholder,
  disabled,
  className,
  'aria-label': label,
}: TagInputProps) {
  const [own, setOwn] = useState(defaultValue)
  const [text, setText] = useState('')
  const [refused, setRefused] = useState<{ tag: string; reason: string }[]>([])
  const [said, setSaid] = useState('')
  const box = useRef<HTMLInputElement>(null)
  const tags = value ?? own

  const change = (next: string[]) => {
    setOwn(next)
    onValueChange?.(next)
  }
  const add = (words: string) => {
    const result = addTags(words, tags, { check, max })
    const count = result.tags.length - tags.length
    if (count) change(result.tags)
    setRefused(result.refused)
    setSaid(count ? `Added ${result.tags.slice(tags.length).join(', ')}` : '')
    // One refused tag stays in the box to be corrected. From a long paste only the good ones are taken.
    setText(result.refused.length === 1 ? (result.refused[0]?.tag ?? '') : '')
  }
  const remove = (tag: string) => {
    change(tags.filter((t) => t !== tag))
    setRefused([])
    setSaid(`Removed ${tag}`)
    box.current?.focus()
  }

  return (
    <div data-slot="tag-input" className={cn('grid w-full min-w-0 gap-1.5', className)}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a bigger target for the field inside */}
      <div
        data-disabled={disabled || undefined}
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget || disabled) return
          event.preventDefault()
          box.current?.focus()
        }}
        className={cn(
          'flex min-h-control-md cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-background p-1 text-sm [--outer-radius:var(--radius-md)]',
          'transition-[border-color] duration-quick hover:border-muted-foreground',
          'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
          'has-aria-invalid:border-destructive has-data-invalid:border-destructive data-disabled:bg-muted data-disabled:opacity-55',
        )}
      >
        {tags.length > 0 && (
          <ul aria-label="Added" className="contents">
            {tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex h-7 min-w-0 max-w-full items-center gap-0.5 rounded-inner-1 bg-secondary pr-0.5 pl-2"
              >
                <span className="truncate" title={tag}>
                  {tag}
                </span>
                {/* design-ok: a cross inside a tag, smaller than any Button */}
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${tag}`}
                  onClick={() => remove(tag)}
                  className="hit-area grid size-6 shrink-0 place-items-center rounded-xs text-muted-foreground hover:bg-secondary-hover hover:text-foreground"
                >
                  <XIcon weight="bold" className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <FieldPrimitive.Control
          ref={box}
          aria-label={label}
          aria-invalid={refused.length > 0 || undefined}
          disabled={disabled}
          placeholder={tags.length ? undefined : placeholder}
          value={text}
          autoComplete="off"
          onValueChange={(next) => {
            if (/[,;]/.test(next)) add(next)
            else {
              setText(next)
              if (refused.length) setRefused([])
            }
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData('text')
            if (!/[,;\n\t]/.test(pasted)) return
            event.preventDefault()
            add(`${text}${pasted}`)
          }}
          onBlur={() => text.trim() && add(text)}
          onKeyDown={(event) => {
            // Enter also confirms a word in Japanese, Chinese and Korean typing. Safari says so only with code 229.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            const last = tags.at(-1)
            if (event.key === 'Enter' && text.trim()) {
              event.preventDefault()
              add(text)
            } else if (event.key === 'Backspace' && !event.repeat && !text && last !== undefined) {
              // Not while the key is held: clearing the text must not run on into the tags.
              event.preventDefault()
              remove(last)
            }
          }}
          // As wide as its words, so it stays beside the last tag until it really needs a row of its own.
          style={{ flexBasis: `${Math.min(40, text.length + 3)}ch` }}
          className="h-7 w-0 min-w-12 max-w-full flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground"
        />
      </div>
      {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
      {refused.length > 0 && (
        <ul role="alert" className="grid gap-0.5 text-destructive-text text-xs">
          {refused.map(({ tag, reason }, i) => (
            <li key={`${tag}-${i}`} className="wrap-break-word">
              <span className="font-medium">{tag}</span> was not added. {reason}
            </li>
          ))}
        </ul>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  )
}
