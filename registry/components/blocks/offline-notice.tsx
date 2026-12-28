'use client'

import { CheckIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export interface OfflineNoticeProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What still works without a connection, and what happens to changes. */
  text?: string
  /** Shown for a few seconds when the connection is back. */
  backText?: string
  /** Set it yourself when you know better than the browser, for example after a failed request. */
  offline?: boolean
}

/** Appears at the lower edge while there is no connection, says what is safe, and leaves by itself. */
export function OfflineNotice({
  text = 'No connection. Your changes are kept here and sent when it is back.',
  backText = 'Connected again. Everything is sent.',
  offline,
  className,
  ...props
}: OfflineNoticeProps) {
  const [lost, setLost] = useState(false)
  const [back, setBack] = useState(false)
  useEffect(() => {
    const read = () => setLost(!navigator.onLine)
    read()
    window.addEventListener('online', read)
    window.addEventListener('offline', read)
    return () => {
      window.removeEventListener('online', read)
      window.removeEventListener('offline', read)
    }
  }, [])
  const off = offline ?? lost
  const [was, setWas] = useState(off)
  if (off !== was) {
    setWas(off)
    setBack(!off)
  }
  useEffect(() => {
    if (!back) return
    const timer = setTimeout(() => setBack(false), 3500)
    return () => clearTimeout(timer)
  }, [back])

  return (
    <div
      data-slot="offline-notice"
      role="status"
      className={cn('pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4', className)}
      {...props}
    >
      {(off || back) && (
        <p className="pointer-events-auto flex max-w-[60ch] items-start gap-2.5 rounded-lg bg-primary px-4 py-3 text-primary-foreground text-sm shadow-lg transition-[opacity,translate] duration-base ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-none">
          {off ? (
            <WifiSlashIcon aria-hidden weight="bold" className="mt-0.5 size-4 shrink-0" />
          ) : (
            <CheckIcon aria-hidden weight="bold" className="mt-0.5 size-4 shrink-0" />
          )}
          {off ? text : backText}
        </p>
      )}
    </div>
  )
}
