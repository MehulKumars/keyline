'use client'

import { ArrowUpIcon, FileIcon, PaperclipIcon, StopIcon, XIcon } from '@phosphor-icons/react'
import {
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/ui/button'
import { checkFiles, type FileRejection } from '@/components/ui/file-drop'
import { cn } from '@/lib/cn'

export interface PromptInputProps {
  /** Return false, or a promise that fails, to keep the words and files in the box. */
  onSend: (text: string, files: File[]) => unknown
  /** The answer is being made: Send turns into Stop. Typing the next question still works. */
  running?: boolean
  onStop?: () => void
  value?: string
  defaultValue?: string
  onValueChange?: (text: string) => void
  /** Remembers unsent words under this name until the tab is closed. Use one per conversation. */
  draftKey?: string
  /** As on a file input. Leave it out to turn attachments off. */
  accept?: string
  /** Largest size of one file, in bytes. */
  maxSize?: number
  /** Beside the paperclip: a Select for the model, or a toggle for a mode. */
  tools?: ReactNode
  label?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  ref?: Ref<HTMLTextAreaElement>
}

const read = (key?: string) => {
  try {
    return key ? sessionStorage.getItem(`draft:${key}`) : null
  } catch {
    return null
  }
}

const store = (key: string | undefined, words: string) => {
  if (!key) return
  try {
    if (words) sessionStorage.setItem(`draft:${key}`, words)
    else sessionStorage.removeItem(`draft:${key}`)
  } catch {
    // Storage can be blocked. The words are still in the box.
  }
}

/** The box a person writes to an assistant in. Enter sends, Shift and Enter makes a new line. */
export function PromptInput({
  onSend,
  running = false,
  onStop,
  value,
  defaultValue = '',
  onValueChange,
  draftKey,
  accept,
  maxSize,
  tools,
  label = 'Message',
  placeholder,
  disabled,
  className,
  ref,
}: PromptInputProps) {
  const [own, setOwn] = useState(defaultValue)
  const [files, setFiles] = useState<File[]>([])
  const [rejected, setRejected] = useState<FileRejection[]>([])
  const [over, setOver] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => box.current as HTMLTextAreaElement)
  /** What is on its way. A send still under way in another conversation does not hold this one up. */
  const sending = useRef<object | null>(null)
  const conversation = useRef(draftKey)
  const text = value ?? own
  const latest = useRef(text)
  latest.current = text
  const ready = !disabled && Boolean(text.trim() || files.length)

  const write = (next: string) => {
    latest.current = next
    setOwn(next)
    onValueChange?.(next)
    store(draftKey, next)
  }

  /** Buttons here vanish or switch off once pressed, so the focus goes to the box. Not on touch: the keyboard would open. */
  const back = (event: MouseEvent) => {
    if ((event.nativeEvent as globalThis.PointerEvent).pointerType !== 'touch') box.current?.focus()
  }

  // Another conversation: its own draft comes in, and nothing written for the last one stays.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the conversation changes
  useEffect(() => {
    const switched = conversation.current !== draftKey
    conversation.current = draftKey
    const draft = read(draftKey)
    if (draft || switched) write(draft ?? '')
    if (switched) {
      sending.current = null
      setFiles([])
      setRejected([])
    }
  }, [draftKey])

  const add = (list: FileList | null) => {
    if (accept === undefined || disabled || !list?.length) return
    const result = checkFiles([...list], { accept, maxSize })
    setRejected(result.rejected)
    setFiles((now) => [...now, ...result.accepted])
  }

  async function send() {
    if (!ready || running || sending.current) return
    const kept = { text, files }
    sending.current = kept
    write('')
    setFiles([])
    setRejected([])
    try {
      if ((await onSend(kept.text.trim(), kept.files)) === false) throw new Error('kept')
    } catch {
      // Not sent, so it comes back, before anything typed in the meantime.
      const together = (since: string | null) => [kept.text, since].filter((t) => t?.trim()).join('\n\n')
      if (conversation.current === draftKey) {
        write(together(latest.current))
        setFiles((now) => [...kept.files, ...now])
      } else store(draftKey, together(read(draftKey)))
    } finally {
      if (sending.current === kept) sending.current = null
    }
  }

  return (
    <div data-slot="prompt-input" className={cn('grid w-full min-w-0 gap-1.5', className)}>
      <form
        data-over={over || undefined}
        data-disabled={disabled || undefined}
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        onDragOver={(event) => {
          // Words dragged in belong to the text box, which knows what to do with them.
          if (accept === undefined || !event.dataTransfer.types.includes('Files')) return
          event.preventDefault()
          setOver(!disabled)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(false)
        }}
        onDrop={(event) => {
          setOver(false)
          if (!event.dataTransfer.files.length) return
          event.preventDefault()
          add(event.dataTransfer.files)
        }}
        className={cn(
          'rounded-xl border border-input bg-background p-1.5 transition-[border-color,background-color] duration-quick [--outer-radius:var(--radius-xl)]',
          'has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:outline-1 has-[textarea:focus-visible]:outline-ring',
          'data-over:border-active data-over:bg-brand-soft data-disabled:bg-muted data-disabled:opacity-55',
        )}
      >
        {files.length > 0 && (
          <ul aria-label="Attached" className="flex flex-wrap gap-1.5 p-1">
            {files.map((file, i) => (
              <li
                key={`${file.name}-${i}`}
                className="inline-flex h-7 max-w-52 items-center gap-1.5 rounded-sm bg-secondary pr-0.5 pl-2 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0"
              >
                <FileIcon aria-hidden />
                <span className="truncate" title={file.name}>
                  {file.name}
                </span>
                {/* design-ok: a cross inside a chip, smaller than any Button */}
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={(event) => {
                    setFiles(files.filter((_, j) => j !== i))
                    back(event)
                  }}
                  className="hit-area grid size-6 shrink-0 place-items-center rounded-xs hover:bg-secondary-hover"
                >
                  <XIcon weight="bold" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {/* design-ok: the box around it is the control, so this one has no outline of its own */}
        <textarea
          ref={box}
          rows={1}
          aria-label={label}
          placeholder={placeholder}
          disabled={disabled}
          value={text}
          onChange={(event) => write(event.target.value)}
          onPaste={(event) => add(event.clipboardData.files)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey) return
            // Enter also confirms a word in Japanese, Chinese and Korean typing. Safari says so only with code 229.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            event.preventDefault()
            send()
          }}
          className="field-sizing-content block max-h-52 min-h-11 w-full min-w-0 resize-none bg-transparent px-2.5 pt-2 pb-1.5 text-base outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center gap-1">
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
                disabled={disabled}
                className="rounded-inner-1.5 text-muted-foreground"
                onClick={() => picker.current?.click()}
              >
                <PaperclipIcon />
              </Button>
            </>
          )}
          <div className="flex min-w-0 flex-1 items-center gap-1">{tools}</div>
          {running ? (
            <Button
              key="stop"
              size="icon"
              variant="secondary"
              aria-label="Stop"
              className="rounded-inner-1.5"
              onClick={(event) => {
                onStop?.()
                back(event)
              }}
            >
              <StopIcon weight="fill" />
            </Button>
          ) : (
            <Button
              key="send"
              size="icon"
              type="submit"
              aria-label="Send"
              disabled={!ready}
              onClick={back}
              className="rounded-inner-1.5"
            >
              <ArrowUpIcon weight="bold" />
            </Button>
          )}
        </div>
      </form>
      {rejected.length > 0 && (
        <ul role="alert" className="grid gap-1 px-1 text-destructive-text text-xs">
          {rejected.map(({ file, reason }, i) => (
            <li key={`${file.name}-${i}`} className="wrap-break-word">
              <span className="font-medium">{file.name}</span> was not added. {reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
