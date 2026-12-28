'use client'

import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export interface MaintenanceProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** What is closed, and why: "We are moving the booking calendar to a larger machine". */
  title: string
  /** When it opens again. Shown in the reader's own time. Leave it out if you do not know. */
  until?: Date | string
  /** Shown once `until` has passed and the page is still closed. */
  late?: string
  /** What people can still do meanwhile. */
  works?: ReactNode[]
  /** What does not work, by name. */
  stopped?: ReactNode[]
  /** What happens to things people sent or started. */
  children?: ReactNode
  contact?: ReactNode
}

function Until({ until, late }: { until: Date; late: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const tick = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(tick)
  }, [])
  if (!now) return <p className="type-display text-5xl">&nbsp;</p>
  const minutes = Math.ceil((until.getTime() - now.getTime()) / 60_000)
  const time = until.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const sameDay = until.toDateString() === now.toDateString()
  const day = until.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
  if (minutes <= 0) return <p className="max-w-[32ch] font-semibold text-xl">{late}</p>
  const left =
    minutes < 60
      ? `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
      : `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ''}`
  return (
    <div>
      <p className="text-muted-foreground">Open again at</p>
      <p className="type-display text-6xl">{time}</p>
      <p className="mt-1 text-muted-foreground">
        {sameDay ? '' : `${day}, `}in about {left.trim()}
      </p>
    </div>
  )
}

/** Closed on purpose, for a while. The time it opens is the largest thing, because that is the question. */
export function Maintenance({
  title,
  until,
  late = 'This takes longer than planned. We are still on it.',
  works = [],
  stopped = [],
  contact,
  children,
  className,
  ...props
}: MaintenanceProps) {
  const lists = [
    { name: 'Still works', items: works },
    { name: 'Closed for now', items: stopped },
  ].filter((l) => l.items.length)
  return (
    <section
      data-slot="maintenance"
      className={cn(
        'mx-auto grid w-full max-w-5xl gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]',
        className,
      )}
      {...props}
    >
      {until && <Until until={new Date(until)} late={late} />}
      <div className={cn('grid content-start gap-6', !until && 'lg:col-span-2')}>
        <h1 className="max-w-[28ch] font-semibold text-2xl">{title}</h1>
        {children && <div className="max-w-[60ch] text-muted-foreground">{children}</div>}
        {lists.length > 0 && (
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {lists.map((l) => (
              <div key={l.name}>
                <h2 className="font-medium text-sm">{l.name}</h2>
                <ul className="mt-1.5 divide-y border-y text-muted-foreground">
                  {l.items.map((x, i) => (
                    <li key={i} className="py-2">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {contact && <p className="text-sm">{contact}</p>}
      </div>
    </section>
  )
}
