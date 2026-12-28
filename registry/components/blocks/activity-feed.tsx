'use client'

import { type KeyboardEvent, type ReactNode, useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

export interface ActivityEvent {
  id: string
  /** The person. Leave it out for things the system did, and give an `icon`. */
  who?: string
  avatar?: string
  icon?: ReactNode
  /** What happened, starting with the verb: "changed the due date to Friday". */
  what: ReactNode
  time: string
  dateTime?: string
  /** Heading it goes under: "Today", "12 December". */
  day: string
  /** What the person wrote. Makes the entry a comment. */
  comment?: ReactNode
}

export interface ActivityFeedProps {
  /** Newest last, so it reads like a conversation. */
  events: ActivityEvent[]
  /** Turns on the comment box. Resolve when it is saved. */
  onComment?: (text: string) => Promise<unknown> | undefined
  /** Shows a button above the first event. */
  onOlder?: () => void
  you?: string
  className?: string
}

/** Who did what to one thing, and what was said about it. */
export function ActivityFeed({ events, onComment, onOlder, you = 'You', className }: ActivityFeedProps) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const days = [...new Set(events.map((e) => e.day))]

  async function send() {
    if (!text.trim() || busy) return
    setBusy(true)
    setFailed(false)
    try {
      await onComment?.(text.trim())
      // Words typed while it was on its way stay in the box.
      setText((now) => (now.startsWith(text) ? now.slice(text.length).trimStart() : now))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div data-slot="activity-feed" className={cn('grid w-full min-w-0 gap-5 text-sm', className)}>
      {onOlder && (
        <Button variant="link" className="justify-self-start" onClick={onOlder}>
          Show earlier activity
        </Button>
      )}
      {days.map((day) => (
        <section key={day} aria-label={day}>
          <h3 className="flex items-center gap-3 pb-3 text-muted-foreground text-xs after:h-px after:flex-1 after:bg-border">
            {day}
          </h3>
          <ol className="grid">
            {events
              .filter((e) => e.day === day)
              .map((e) => (
                <li key={e.id} className="group/event grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3">
                  <div aria-hidden className="flex flex-col items-center">
                    {e.who ? (
                      <Avatar name={e.who} src={e.avatar} size="xs" />
                    ) : (
                      <span className="grid size-6 place-items-center text-muted-foreground [&_svg]:size-4">
                        {e.icon ?? <span className="size-1.5 rounded-full bg-current" />}
                      </span>
                    )}
                    <span className="my-1 w-px flex-1 bg-border group-last/event:hidden" />
                  </div>
                  <div className="grid min-w-0 content-start gap-2 pt-0.5 pb-4 group-last/event:pb-0">
                    <p className="wrap-anywhere">
                      {e.who && <span className="font-medium">{e.who} </span>}
                      <span className="text-muted-foreground">
                        {e.what}{' '}
                        <time dateTime={e.dateTime} className="whitespace-nowrap text-xs">
                          {e.time}
                        </time>
                      </span>
                    </p>
                    {e.comment && (
                      <div className="wrap-anywhere w-fit max-w-[60ch] rounded-lg rounded-tl-xs bg-muted px-3 py-2">
                        {e.comment}
                      </div>
                    )}
                  </div>
                </li>
              ))}
          </ol>
        </section>
      ))}
      {onComment && (
        <form
          className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <Avatar name={you} size="xs" className="mt-1.5" />
          <div className="grid gap-2">
            <Textarea
              rows={1}
              aria-label="Write a comment"
              placeholder="Write a comment"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event: KeyboardEvent) => {
                if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
                event.preventDefault()
                send()
              }}
              className="min-h-control-md"
            />
            {failed && (
              <p role="alert" className="text-destructive-text">
                Not sent. Your words are still here. Check the connection and try again.
              </p>
            )}
            {text.trim() && (
              <div className="flex items-center gap-3">
                <Button type="submit" size="sm" loading={busy}>
                  Comment
                </Button>
                <KbdGroup className="max-sm:hidden pointer-coarse:hidden">
                  <Kbd>Ctrl</Kbd>
                  <Kbd>Enter</Kbd>
                </KbdGroup>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
