'use client'

import { CheckIcon, CloudSlashIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type SaveState = 'saved' | 'saving' | 'offline' | 'conflict' | 'error'

const LOOK = {
  saved: { icon: <CheckIcon weight="bold" />, ink: 'text-muted-foreground', text: 'Saved' },
  saving: { icon: <Spinner />, ink: 'text-muted-foreground', text: 'Saving' },
  offline: {
    icon: <CloudSlashIcon weight="bold" />,
    ink: 'text-warning-text',
    text: 'Offline. Kept on this device',
  },
  conflict: {
    icon: <WarningIcon weight="bold" />,
    ink: 'text-warning-text',
    text: 'Someone else changed this too',
  },
  error: { icon: <WarningCircleIcon weight="bold" />, ink: 'text-destructive-text', text: 'Not saved' },
} satisfies Record<SaveState, { icon: ReactNode; ink: string; text: string }>

export interface SaveStatusProps extends Omit<ComponentProps<'div'>, 'children'> {
  state: SaveState
  /** Replaces the sentence, for example "Saved to Drafts" or "Changed by Kofi at 14:02". */
  children?: ReactNode
  /** The way out: Compare for a conflict, Try again for an error. */
  action?: { label: string; onClick: () => void }
}

/**
 * Says in words whether the work is safe. A save that takes under half a second never shows as saving,
 * so the line does not blink with every pause in typing.
 */
export function SaveStatus({ state, children, action, className, ...props }: SaveStatusProps) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    setSlow(false)
    if (state !== 'saving') return
    const timer = setTimeout(() => setSlow(true), 500)
    return () => clearTimeout(timer)
  }, [state])

  const seen = state === 'saving' && !slow ? 'saved' : state
  const { icon, ink, text } = LOOK[seen]
  const trouble = seen === 'conflict' || seen === 'error' || seen === 'offline'
  const words = (seen === state && children) || text
  return (
    <div
      data-slot="save-status"
      data-state={state}
      className={cn('flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm', className)}
      {...props}
    >
      <span className={cn('flex min-w-0 items-start gap-2', ink)}>
        <span aria-hidden className="grid h-[1lh] w-4 shrink-0 place-items-center [&_svg]:size-4">
          {icon}
        </span>
        <span className={cn('wrap-anywhere min-w-0', trouble && 'font-medium')}>{words}</span>
      </span>
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      {/* Only trouble is worth interrupting for. Every quiet save read out would be noise. */}
      <span role="status" className="sr-only">
        {trouble && words}
      </span>
    </div>
  )
}
