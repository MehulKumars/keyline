'use client'

import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export interface ContactChannel {
  label: string
  handle: string
  href: string
  /** What it is good for: "for bugs", "for a quick question". */
  use?: string
}

export interface ContactPanelProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** What to write about. A sentence, not "Contact". */
  title: string
  email: string
  /** When an answer comes, and what to put in the message. */
  note?: ReactNode
  channels?: ContactChannel[]
  /** Such as "Europe/Oslo". Shows what time it is there, so people know whether to expect an answer. */
  timeZone?: string
  /** Name of the place for the clock. */
  place?: string
}

function Clock({ timeZone, place }: { timeZone: string; place?: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const tick = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(tick)
  }, [])
  const time = now?.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
  return (
    <p className="text-muted-foreground">
      {time ? `It is ${time} now in ${place ?? timeZone.split('/').pop()?.replaceAll('_', ' ')}.` : '\u00a0'}
    </p>
  )
}

/** One address, large enough to be the only thing you see, and the other ways in a quiet list. */
export function ContactPanel({
  title,
  email,
  note,
  channels = [],
  timeZone,
  place,
  className,
  ...props
}: ContactPanelProps) {
  const [user, host] = email.split('@')
  return (
    <section
      data-slot="contact-panel"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] border-t pt-10', className)}
      {...props}
    >
      <h2 className="text-lg text-muted-foreground">{title}</h2>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
        <a
          href={`mailto:${email}`}
          className="type-display wrap-anywhere min-w-0 rounded-sm text-5xl underline decoration-2 decoration-brand-line underline-offset-[0.14em] transition-colors duration-quick hover:decoration-brand"
        >
          {user}
          <wbr />@{host}
        </a>
        <CopyButton value={email} label="Copy the address" size="icon" variant="outline" />
      </p>
      <div className="mt-10 grid gap-x-14 gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid max-w-[44ch] content-start gap-2">
          {note && <div>{note}</div>}
          {timeZone && <Clock timeZone={timeZone} place={place} />}
        </div>
        {channels.length > 0 && (
          <ul className="divide-y border-y">
            {channels.map((c) => (
              <li key={c.href}>
                <a
                  href={c.href}
                  className="group grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 rounded-sm py-3 sm:grid-cols-[9rem_minmax(0,1fr)_auto]"
                >
                  <span className="text-muted-foreground">{c.label}</span>
                  <span className="truncate font-medium decoration-brand-line underline-offset-4 group-hover:underline">
                    {c.handle}
                  </span>
                  {c.use && (
                    <span className="text-muted-foreground max-sm:col-start-2 max-sm:text-sm">{c.use}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
