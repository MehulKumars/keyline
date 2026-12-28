'use client'

import { BellIcon, CheckIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface NotificationItem {
  id: string
  /** The whole message, readable without opening it. */
  title: ReactNode
  detail?: ReactNode
  time: string
  /** Heading it goes under: "Today", "Earlier". */
  group: string
  read: boolean
  href?: string
  /** An Avatar size "sm" or an icon. */
  media?: ReactNode
}

export interface NotificationsProps {
  items: NotificationItem[]
  onRead: (id: string, read: boolean) => void
  onReadAll: () => void
  /** Called when one is opened, in place of following its `href`. */
  onOpen?: (item: NotificationItem) => void
  /** At the bottom: a link to choose what is sent. */
  footer?: ReactNode
  defaultOpen?: boolean
  className?: string
}

/** The bell and its panel. The number counts what is unread, and opening the panel does not clear it. */
export function Notifications({
  items,
  onRead,
  onReadAll,
  onOpen,
  footer,
  defaultOpen,
  className,
}: NotificationsProps) {
  const [show, setShow] = useState<'unread' | 'all'>('all')
  const [open, setOpen] = useState(defaultOpen ?? false)
  const unread = items.filter((i) => !i.read).length
  const shown = show === 'all' ? items : items.filter((i) => !i.read)
  const groups = [...new Set(shown.map((i) => i.group))]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
            className={cn('data-popup-open:bg-accent', className)}
          />
        }
      >
        <BellIcon />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-0 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-brand-foreground text-xs tabular-nums leading-none ring-2 ring-background"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="flex max-h-[min(34rem,var(--available-height))] w-96 flex-col gap-0 overflow-hidden p-0"
      >
        <div className="flex shrink-0 items-center gap-2 border-b py-2 pr-2 pl-4">
          <PopoverTitle>Notifications</PopoverTitle>
          <ToggleGroup
            aria-label="Which notifications"
            value={[show]}
            onValueChange={([next]) => setShow(next as 'all')}
            className="ml-auto h-control-sm"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
          </ToggleGroup>
        </div>
        {shown.length === 0 ? (
          <div className="grid gap-1 px-6 py-10 text-center">
            <p className="font-medium">{items.length ? 'All read' : 'Nothing yet'}</p>
            <p className="text-muted-foreground">
              {items.length
                ? 'New ones appear here and on the bell.'
                : 'Messages, mentions and changes to your work will show up here.'}
            </p>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {groups.map((group) => (
              <section key={group} aria-label={group}>
                <h3 className="sticky top-0 z-10 bg-popover px-4 pt-3 pb-1 text-muted-foreground text-xs">
                  {group}
                </h3>
                <ul>
                  {shown
                    .filter((i) => i.group === group)
                    .map((item) => (
                      <li key={item.id} className="group/note relative flex items-start hover:bg-muted">
                        <AppLink
                          href={item.href ?? '#'}
                          onClick={(event) => {
                            onRead(item.id, true)
                            if (!onOpen) return
                            event.preventDefault()
                            onOpen(item)
                            setOpen(false)
                          }}
                          className="flex min-w-0 flex-1 gap-3 py-2.5 pr-12 pl-4 -outline-offset-2"
                        >
                          {item.media && (
                            <span className="shrink-0 pt-0.5 text-muted-foreground [&>svg]:size-5">
                              {item.media}
                            </span>
                          )}
                          <span className="grid min-w-0 gap-0.5">
                            <span className={cn('wrap-break-word', !item.read && 'font-medium')}>
                              {item.title}
                            </span>
                            {item.detail && (
                              <span className="line-clamp-2 text-muted-foreground">{item.detail}</span>
                            )}
                            <span className="text-muted-foreground text-xs">{item.time}</span>
                          </span>
                        </AppLink>
                        {/* design-ok: the unread dot itself */}
                        <button
                          type="button"
                          aria-label={item.read ? 'Mark as unread' : 'Mark as read'}
                          onClick={() => onRead(item.id, !item.read)}
                          className="hit-area group/dot absolute top-2 right-3 grid size-7 place-items-center rounded-sm hover:bg-accent"
                        >
                          <span
                            className={cn(
                              'size-2 rounded-full',
                              item.read
                                ? 'border border-input opacity-0 group-hover/note:opacity-100 group-focus-visible/dot:opacity-100'
                                : 'bg-brand',
                            )}
                          />
                        </button>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t px-2 py-1.5">
          <Button size="sm" variant="ghost" disabled={unread === 0} onClick={onReadAll}>
            <CheckIcon /> Mark all as read
          </Button>
          {footer}
        </div>
      </PopoverContent>
    </Popover>
  )
}
