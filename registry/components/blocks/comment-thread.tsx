'use client'

import { ArrowCounterClockwiseIcon, CheckCircleIcon, DotsThreeIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Markdown } from '@/components/ui/markdown'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useInBrowser, useNow } from '@/hooks/use-now'
import { cn } from '@/lib/cn'

export interface ThreadComment {
  id: string
  author: { name: string; src?: string }
  /** Markdown. Pictures in it are shown as links. */
  body: string
  at: Date
  edited?: boolean
  /** Yours, so it can be edited and deleted. */
  mine?: boolean
  /** Reactions, files, anything under the text. */
  after?: ReactNode
}

export interface CommentThreadProps {
  /** Oldest first. The first one is the start of the thread. */
  comments: ThreadComment[]
  /** The words or thing it is about. */
  about?: ReactNode
  resolved?: boolean
  onResolvedChange?: (resolved: boolean) => void
  /** Resolves when it is sent. If it rejects, the text stays in the field. */
  onReply?: (text: string) => void | Promise<void>
  onEdit?: (id: string, text: string) => void | Promise<void>
  /** Called once the time to undo is over, so nothing has to be brought back. */
  onDelete?: (id: string) => void
  /** Milliseconds to undo a delete. */
  undoFor?: number
  /** The moment "now" for the dates. The reader's own clock without it. */
  now?: Date
  loading?: boolean
  className?: string
}

const FULL = /* @__PURE__ */ new Intl.DateTimeFormat('en', { dateStyle: 'long', timeStyle: 'short' })

function ago(at: Date, now?: Date) {
  // Until the reader's zone is known it is the date in the one that is the same for all.
  if (!now)
    return new Intl.DateTimeFormat('en', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(at)
  const minutes = Math.floor((now.getTime() - at.getTime()) / 60000)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes} min`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h`
  const days = Math.floor(minutes / 1440)
  if (days < 7) return days === 1 ? '1 day' : `${days} days`
  const year = at.getFullYear() === now.getFullYear() ? undefined : 'numeric'
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year }).format(at)
}

function Composer({
  label,
  send,
  start = '',
  placeholder,
  onSend,
  onCancel,
}: {
  label: string
  send: string
  start?: string
  placeholder?: string
  onSend: (text: string) => void | Promise<void>
  onCancel?: () => void
}) {
  const [text, setText] = useState(start)
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle')
  const field = useRef<HTMLTextAreaElement>(null)
  const editing = !!onCancel

  useEffect(() => {
    if (!editing) return
    // The menu gives focus back to its button as it closes. This comes after that.
    const frame = requestAnimationFrame(() => {
      const el = field.current
      el?.focus()
      el?.setSelectionRange(el.value.length, el.value.length)
    })
    return () => cancelAnimationFrame(frame)
  }, [editing])

  const submit = async () => {
    const words = text.trim()
    if (!words || state === 'sending') return
    setState('sending')
    try {
      await onSend(words)
      setText('')
      setState('idle')
    } catch {
      setState('failed')
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      submit()
    }
    if (e.key === 'Escape' && onCancel) {
      e.stopPropagation()
      onCancel()
    }
  }

  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Textarea
        ref={field}
        aria-label={label}
        aria-keyshortcuts="Control+Enter"
        rows={1}
        placeholder={placeholder}
        value={text}
        readOnly={state === 'sending'}
        onChange={(e) => {
          setText(e.target.value)
          setState('idle')
        }}
        onKeyDown={onKeyDown}
        className="min-h-control-md"
      />
      {(text || editing) && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p role="alert" className="mr-auto text-destructive-text text-sm">
            {state === 'failed' && 'Not sent. Your text is still here, try again.'}
          </p>
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" loading={state === 'sending'} disabled={!text.trim()}>
            {send}
          </Button>
        </div>
      )}
    </form>
  )
}

/** One conversation about one thing, from the first remark to "that is settled". */
export function CommentThread({
  comments,
  about,
  resolved = false,
  onResolvedChange,
  onReply,
  onEdit,
  onDelete,
  undoFor = 8000,
  now: given,
  loading,
  className,
}: CommentThreadProps) {
  const here = useInBrowser()
  const moment = useNow(given)
  const now = here ? moment : undefined
  const [editing, setEditing] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState<string[]>([])
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const remove = useRef(onDelete)
  useEffect(() => {
    remove.current = onDelete
  })

  // Leaving the page is not an undo: what was deleted stays deleted.
  useEffect(() => {
    const waiting = timers.current
    return () => {
      for (const [id, timer] of waiting) {
        clearTimeout(timer)
        remove.current?.(id)
      }
      waiting.clear()
    }
  }, [])

  const keep = (id: string) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setLeaving((all) => all.filter((x) => x !== id))
  }
  const startDelete = (id: string) => {
    setLeaving((all) => [...all, id])
    const timer = setTimeout(() => {
      keep(id)
      remove.current?.(id)
    }, undoFor)
    timers.current.set(id, timer)
  }

  const folded = resolved && !open
  const shown = folded ? comments.slice(0, 1) : comments
  const more = comments.length - 1

  return (
    <section
      data-slot="comment-thread"
      aria-label="Comments"
      aria-busy={loading || undefined}
      className={cn('grid w-full min-w-0 gap-5', className)}
    >
      {(about || onResolvedChange) && (
        <header className="flex items-center gap-3 border-b pb-3">
          {about && <h3 className="wrap-anywhere min-w-0 font-semibold text-sm">{about}</h3>}
          {onResolvedChange && !loading && comments.length > 0 && (
            <Button
              variant={resolved ? 'ghost' : 'outline'}
              size="sm"
              className="ml-auto"
              onClick={() => {
                setOpen(false)
                onResolvedChange(!resolved)
              }}
            >
              {resolved ? <ArrowCounterClockwiseIcon /> : <CheckCircleIcon />}
              {resolved ? 'Reopen' : 'Resolve'}
            </Button>
          )}
        </header>
      )}

      {loading ? (
        <div className="grid gap-5">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton shape="circle" className="size-8" />
              <div className="grid flex-1 gap-2">
                <Skeleton shape="text" className="max-w-32" />
                <Skeleton shape="text" className="max-w-72" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-sm">No comments yet. Ask a question or leave a note.</p>
      ) : (
        <ol className="grid gap-5">
          {shown.map((c) => {
            if (leaving.includes(c.id)) {
              return (
                <li key={c.id} className="flex items-center gap-3 pl-11 text-muted-foreground text-sm">
                  <span role="status">Comment deleted</span>
                  <UndoButton onClick={() => keep(c.id)} />
                </li>
              )
            }
            const tools = c.mine && !resolved && editing !== c.id && (onEdit || onDelete)
            return (
              <li key={c.id} className="flex gap-3">
                <Avatar name={c.author.name} src={c.author.src} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex min-h-8 items-center gap-2 text-sm">
                    <span className="min-w-0 truncate font-semibold">{c.author.name}</span>
                    <time
                      dateTime={c.at.toISOString()}
                      title={now && FULL.format(c.at)}
                      className="shrink-0 text-muted-foreground text-xs"
                    >
                      {ago(c.at, now)}
                      {c.edited && ', edited'}
                    </time>
                    {tools && (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label="Your comment" />}
                          className="-my-1 ml-auto text-muted-foreground"
                        >
                          <DotsThreeIcon weight="bold" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {onEdit && (
                            <DropdownMenuItem onClick={() => setEditing(c.id)}>Edit</DropdownMenuItem>
                          )}
                          {onDelete && (
                            <DropdownMenuItem variant="destructive" onClick={() => startDelete(c.id)}>
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  {editing === c.id && onEdit ? (
                    <Composer
                      label="Edit your comment"
                      send="Save"
                      start={c.body}
                      onSend={async (text) => {
                        if (text !== c.body) await onEdit(c.id, text)
                        setEditing(null)
                      }}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <Markdown
                      source={c.body}
                      images={false}
                      topHeading={4}
                      className="[--read:var(--text-sm)]"
                    />
                  )}
                  {c.after && <div className="pt-2.5">{c.after}</div>}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {resolved && more > 0 && !loading && (
        <Button variant="link" size="sm" className="ml-11 justify-self-start" onClick={() => setOpen(!open)}>
          {folded ? `Show ${more} ${more === 1 ? 'reply' : 'replies'}` : 'Hide replies'}
        </Button>
      )}
      {!resolved && !loading && onReply && (
        <div className={cn(comments.length > 0 && 'pl-11')}>
          <Composer
            label={comments.length ? 'Reply' : 'Comment'}
            send={comments.length ? 'Reply' : 'Comment'}
            placeholder={comments.length ? 'Reply' : 'Write a comment'}
            onSend={onReply}
          />
        </div>
      )}
    </section>
  )
}

/** Takes focus when it appears: the menu that had it is gone, and this is the way back. */
function UndoButton({ onClick }: { onClick: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const frame = requestAnimationFrame(() => button.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <Button ref={button} variant="link" size="sm" onClick={onClick}>
      Undo
    </Button>
  )
}
