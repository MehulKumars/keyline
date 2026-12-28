'use client'

import {
  ArrowClockwiseIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  FileIcon,
  PaperclipIcon,
  StopIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react'
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { CopyButton } from '@/components/ui/copy-button'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { cn } from '@/lib/cn'

export interface ChatSource {
  title: string
  href: string
  /** Where it is from, such as the site or the folder. */
  from?: string
}

export interface ChatFile {
  id: string
  name: string
}

export interface ChatMessage {
  id: string
  role: 'person' | 'assistant'
  /**
   * Paragraphs, lists starting with "- ", `code`, **bold** and fenced code blocks.
   * [1] becomes a link to the first source.
   */
  text: string
  sources?: ChatSource[]
  files?: ChatFile[]
  /** The answer stopped here. Say why and what to do. */
  error?: string
}

export interface ChatProps {
  messages: ChatMessage[]
  /** `waiting`: sent, no words yet. `streaming`: the last message is still growing. */
  status?: 'idle' | 'waiting' | 'streaming'
  onSend: (text: string, files: File[]) => void
  onStop: () => void
  /** Asks again for the answer with this id. */
  onRetry?: (id: string) => void
  /** What the assistant is doing while waiting, such as "Reading 3 files". */
  waitingLabel?: string
  /** Shown before the first message. */
  empty?: ReactNode
  /** Questions to start with. Clicking one puts it in the box, so it can be changed first. */
  suggestions?: string[]
  placeholder?: string
  /** Under the box: a short note, or a model picker. */
  footer?: ReactNode
  /** As on a file input. Leave it out to turn attachments off. */
  accept?: string
  /** `href` of the source that is open beside the conversation. Its number is marked in the answer. */
  openSource?: string
  className?: string
}

function inline(text: string, sources: ChatSource[], open?: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*| ?\[\d+\])/g).map((part, i) => {
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`'))
      return (
        <code key={i} className="wrap-anywhere rounded-xs bg-muted px-1 py-0.5 font-mono text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      )
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    const source = /^ ?\[\d+\]$/.test(part) && sources[Number(part.trim().slice(1, -1)) - 1]
    if (source)
      return (
        <Fragment key={i}>
          {/* Joined to the word before it, so a number never starts a line. */}
          {'\u2060'}
          <a
            href={source.href}
            title={source.title}
            aria-current={source.href === open || undefined}
            className="ml-1 inline-grid h-4.5 min-w-4.5 place-items-center rounded-xs bg-secondary px-1 align-[0.1em] text-xs tabular-nums hover:bg-secondary-hover aria-current:bg-brand aria-current:text-brand-foreground"
          >
            {part.trim().slice(1, -1)}
          </a>
        </Fragment>
      )
    return part
  })
}

/** Enough formatting for answers. For full Markdown, render it yourself and keep the rest. */
function Answer({ text, sources = [], open }: { text: string; sources?: ChatSource[]; open?: string }) {
  // An odd number of fences means the last block is still arriving. It is drawn as code already.
  return (
    <div className="wrap-anywhere grid min-w-0 gap-3.5">
      {text.split(/```/g).map((chunk, i) => {
        if (i % 2) {
          const [first = '', ...lines] = chunk.split('\n')
          return <CodeBlock key={i} code={lines.join('\n').trimEnd()} filename={first.trim() || undefined} />
        }
        return chunk
          .trim()
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((block, j) => {
            const lines = block.split('\n')
            const list = lines.every((l) => l.startsWith('- ') || l.startsWith('-'))
            return (
              <Fragment key={`${i}-${j}`}>
                {list ? (
                  <ul className="grid list-disc gap-1.5 pl-5 marker:text-muted-foreground">
                    {lines.map((l, k) => (
                      <li key={k}>{inline(l.replace(/^-\s*/, ''), sources, open)}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="wrap-anywhere">{inline(block, sources, open)}</p>
                )}
              </Fragment>
            )
          })
      })}
    </div>
  )
}

const chip =
  'inline-flex h-7 max-w-52 items-center gap-1.5 rounded-sm bg-secondary px-2 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0'

function Composer({
  status,
  onSend,
  onStop,
  placeholder,
  accept,
  draft,
}: Pick<ChatProps, 'onSend' | 'onStop' | 'placeholder' | 'accept'> & {
  status: 'idle' | 'waiting' | 'streaming'
  draft: { text: string; at: number }
}) {
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const box = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const busy = status !== 'idle'
  const ready = Boolean(text.trim() || files.length)
  const add = (list: FileList | null) => accept !== undefined && list && setFiles((now) => [...now, ...list])

  useEffect(() => {
    if (!draft.at) return
    setText((now) => (now.trim() ? `${now.trimEnd()}\n${draft.text}` : draft.text))
    box.current?.focus()
  }, [draft])

  function send() {
    if (!ready || busy) return
    onSend(text.trim(), files)
    setText('')
    setFiles([])
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      onDragOver={(event) => accept !== undefined && event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        add(event.dataTransfer.files)
      }}
      className="rounded-xl border border-input bg-background p-1.5 transition-[border-color] duration-quick [--outer-radius:var(--radius-xl)] focus-within:border-ring focus-within:outline-1 focus-within:outline-ring"
    >
      {files.length > 0 && (
        <ul aria-label="Attached" className="flex flex-wrap gap-1.5 px-1 pt-0.5 pb-2">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className={cn(chip, 'pr-0.5')}>
              <FileIcon aria-hidden />
              <span className="truncate" title={file.name}>
                {file.name}
              </span>
              {/* design-ok: a cross inside a chip, smaller than any Button */}
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
                className="hit-area grid size-6 place-items-center rounded-xs hover:bg-secondary-hover"
              >
                <XIcon weight="bold" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-1">
        {accept !== undefined && (
          <>
            {/* design-ok: hidden, the button next to it is the control */}
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              accept={accept}
              aria-label="Files"
              onChange={(event) => {
                add(event.currentTarget.files)
                event.currentTarget.value = ''
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Attach files"
              className="rounded-inner-1.5 text-muted-foreground"
              onClick={() => picker.current?.click()}
            >
              <PaperclipIcon />
            </Button>
          </>
        )}
        {/* design-ok: the box around it is the control, so this one has no outline of its own */}
        <textarea
          ref={box}
          rows={1}
          aria-label="Message"
          placeholder={placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onPaste={(event) => event.clipboardData.files.length && add(event.clipboardData.files)}
          onKeyDown={(event) => {
            // Enter also confirms a word in Japanese, Chinese and Korean typing.
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            // A phone keyboard has no Shift Enter. There Enter starts a line and the button sends.
            if (window.matchMedia('(pointer: coarse)').matches) return
            event.preventDefault()
            send()
          }}
          className="field-sizing-content my-auto block max-h-52 min-h-[1lh] min-w-0 flex-1 resize-none bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground"
        />
        {busy ? (
          <Button
            size="icon"
            variant="secondary"
            aria-label="Stop"
            className="rounded-inner-1.5"
            onClick={onStop}
          >
            <StopIcon weight="fill" />
          </Button>
        ) : (
          <Button size="icon" type="submit" aria-label="Send" disabled={!ready} className="rounded-inner-1.5">
            <ArrowUpIcon weight="bold" />
          </Button>
        )}
      </div>
    </form>
  )
}

/**
 * A conversation with an assistant. It stays at the newest words while they arrive, and stops
 * following as soon as the person scrolls up to read.
 */
export function Chat({
  messages,
  status = 'idle',
  onSend,
  onStop,
  onRetry,
  waitingLabel = 'Thinking',
  empty,
  suggestions = [],
  placeholder = 'Ask something',
  footer,
  accept,
  openSource,
  className,
}: ChatProps) {
  const view = useRef<HTMLDivElement>(null)
  const [following, setFollowing] = useState(true)
  const [draft, setDraft] = useState({ text: '', at: 0 })
  const lastText = messages.at(-1)?.text

  const toEnd = (behavior: ScrollBehavior = 'instant') =>
    view.current?.scrollTo?.({ top: view.current.scrollHeight, behavior })

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when new words arrive
  useEffect(() => {
    if (following) toEnd()
  }, [lastText, messages.length, status])

  return (
    <div
      data-slot="chat"
      className={cn(
        'flex min-h-0 w-full flex-1 flex-col',
        // Before the first message the box sits with the greeting. On a phone it stays by the thumb.
        messages.length === 0 && 'sm:justify-center sm:pb-14',
        className,
      )}
    >
      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col',
          messages.length === 0 && 'sm:flex-initial sm:*:flex-auto',
        )}
      >
        <div
          ref={view}
          role="log"
          aria-label="Conversation"
          aria-busy={status !== 'idle'}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: people scroll it with the keyboard
          tabIndex={0}
          onScroll={(event) => {
            const el = event.currentTarget
            setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 48)
          }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 -outline-offset-2"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-6 py-6">
              {empty}
              {suggestions.length > 0 && (
                <ul className="divide-y divide-border border-y">
                  {suggestions.map((text, i) => (
                    <li key={text}>
                      {/* design-ok: a full-width row of a list */}
                      <button
                        type="button"
                        onClick={() => setDraft({ text, at: draft.at + i + 1 })}
                        className="-mx-3 w-[calc(100%+1.5rem)] rounded-sm px-3 py-2.5 text-left text-sm hover:bg-muted"
                      >
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <ol className="mx-auto grid max-w-2xl gap-8 py-6 text-base">
              {messages.map((m, i) => {
                const last = i === messages.length - 1
                const growing = last && status === 'streaming'
                if (m.role === 'person')
                  return (
                    <li key={m.id} className="grid max-w-[85%] justify-items-end gap-1.5 justify-self-end">
                      <span className="sr-only">You:</span>
                      {m.files && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {m.files.map((f) => (
                            <span key={f.id} className={chip}>
                              <FileIcon aria-hidden />
                              <span className="truncate">{f.name}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      {m.text && (
                        <div className="wrap-anywhere whitespace-pre-wrap rounded-xl rounded-br-xs bg-muted px-3.5 py-2">
                          {m.text}
                        </div>
                      )}
                    </li>
                  )
                return (
                  <li key={m.id} className="group/answer grid min-w-0 gap-3">
                    <span className="sr-only">Assistant:</span>
                    <Answer text={m.text} sources={m.sources} open={openSource} />
                    {m.error && (
                      <p role="alert" className="flex items-start gap-2 text-destructive-text text-sm">
                        <WarningCircleIcon aria-hidden weight="bold" className="mt-1 size-4 shrink-0" />
                        {m.error}
                      </p>
                    )}
                    {!growing && m.sources && m.sources.length > 0 && (
                      <ol aria-label="Sources" className="grid gap-1 border-t pt-3 text-sm">
                        {m.sources.map((s, n) => (
                          <li key={s.href} className="flex min-w-0 items-baseline gap-2.5">
                            <span className="w-3 shrink-0 text-right text-muted-foreground text-xs tabular-nums">
                              {n + 1}
                            </span>
                            <a
                              href={s.href}
                              className="truncate rounded-xs underline-offset-4 hover:underline"
                            >
                              {s.title}
                            </a>
                            {s.from && (
                              <span className="shrink-0 text-muted-foreground text-xs">{s.from}</span>
                            )}
                          </li>
                        ))}
                      </ol>
                    )}
                    {!growing && (
                      <div
                        className={cn(
                          '-ml-1.5 flex items-center text-muted-foreground transition-opacity duration-quick',
                          !last &&
                            'opacity-0 group-focus-within/answer:opacity-100 group-hover/answer:opacity-100 pointer-coarse:opacity-100',
                        )}
                      >
                        {m.text && <CopyButton value={m.text} label="Copy answer" />}
                        {onRetry && (
                          <Button
                            variant="ghost"
                            size={m.error ? 'sm' : 'icon-sm'}
                            aria-label="Try again"
                            onClick={() => onRetry(m.id)}
                          >
                            <ArrowClockwiseIcon />
                            {m.error && 'Try again'}
                          </Button>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
              {status === 'waiting' && (
                <li role="status" className="flex items-center gap-2.5 text-muted-foreground text-sm">
                  <span aria-hidden className="size-2 animate-pulse rounded-full bg-brand" />
                  {waitingLabel}
                </li>
              )}
            </ol>
          )}
        </div>
        {!following && messages.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="-translate-x-1/2 absolute bottom-3 left-1/2"
            onClick={() => toEnd('smooth')}
          >
            <ArrowDownIcon weight="bold" /> Newest
          </Button>
        )}
      </div>
      <div className="shrink-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="group/composer mx-auto grid max-w-2xl gap-2">
          <Composer
            status={status}
            onSend={(text, files) => {
              setFollowing(true)
              onSend(text, files)
            }}
            onStop={onStop}
            placeholder={placeholder}
            accept={accept}
            draft={draft}
          />
          <div className="flex items-center justify-between gap-4 px-1 text-muted-foreground text-xs">
            <div>{footer}</div>
            <p className="flex shrink-0 items-center gap-1.5 opacity-0 transition-opacity duration-quick group-focus-within/composer:opacity-100 max-sm:hidden pointer-coarse:hidden">
              <KbdGroup>
                <Kbd>Shift</Kbd>
                <Kbd>Enter</Kbd>
              </KbdGroup>
              for a new line
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
