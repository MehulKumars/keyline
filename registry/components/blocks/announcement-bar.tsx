'use client'

import { XIcon } from '@phosphor-icons/react'
import { type ReactNode, useLayoutEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface AnnouncementBarProps {
  /** One sentence. Say what changed and for whom. */
  children: ReactNode
  /** Where the news is told in full. */
  link?: { label: string; href: string }
  /** Lets people close it, and remembers that under this name. Use a new name for new news. */
  remember?: string
  className?: string
}

const key = (name: string) => `announcement:${name}`

export function AnnouncementBar({ children, link, remember, className }: AnnouncementBarProps) {
  const [closed, setClosed] = useState(false)

  // Before the first paint, so a closed bar never flashes.
  useLayoutEffect(() => {
    if (!remember) return
    try {
      setClosed(localStorage.getItem(key(remember)) === 'closed')
    } catch {
      // Storage can be blocked. The bar then comes back next time.
    }
  }, [remember])

  if (closed) return null
  return (
    <aside
      data-slot="announcement-bar"
      aria-label="Announcement"
      className={cn('w-full bg-brand-soft text-brand-text text-sm', className)}
    >
      <div className="mx-auto flex w-full max-w-6xl items-start gap-3 px-4 sm:px-6">
        <p className="min-w-0 flex-1 py-2.5">
          {children}
          {link && (
            <>
              {' '}
              <AppLink
                href={link.href}
                className="hit-area whitespace-nowrap rounded-xs font-medium underline decoration-brand-line underline-offset-4 transition-colors duration-quick hover:decoration-current"
              >
                {link.label}
              </AppLink>
            </>
          )}
        </p>
        {remember && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close announcement"
            className="-mr-1.5 mt-1 hover:bg-brand-soft-hover"
            onClick={() => {
              setClosed(true)
              try {
                localStorage.setItem(key(remember), 'closed')
              } catch {
                // Same as above.
              }
            }}
          >
            <XIcon />
          </Button>
        )}
      </div>
    </aside>
  )
}
