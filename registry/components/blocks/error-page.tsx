'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export interface ErrorPageProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** What could not be done, in the person's words: "We could not save the invoice". */
  title: string
  /** What happened to their work. This is the first thing they worry about. */
  kept?: ReactNode
  /** What to try, in order. */
  steps?: ReactNode[]
  onRetry?: () => void
  retryLabel?: string
  retrying?: boolean
  /** Another way out, such as a link home. */
  actions?: ReactNode
  /** The id support needs. */
  code?: string
  /** Who to write to with the id. */
  contact?: ReactNode
}

/** When something broke: what it means for the person's work, what to try, and what to send if that fails. */
export function ErrorPage({
  title,
  kept,
  steps = [],
  onRetry,
  retryLabel = 'Try again',
  retrying,
  actions,
  code,
  contact,
  className,
  ...props
}: ErrorPageProps) {
  return (
    <section
      data-slot="error-page"
      role="alert"
      className={cn('mx-auto w-full max-w-xl', className)}
      {...props}
    >
      <h1 className="type-display text-4xl">{title}</h1>
      {kept && <p className="mt-3 text-lg">{kept}</p>}
      {steps.length > 0 && (
        <ol className="mt-6 grid list-decimal gap-2 pl-5 text-muted-foreground marker:text-foreground marker:[font-variant-numeric:normal]">
          {steps.map((s, i) => (
            <li key={i} className="pl-1">
              {s}
            </li>
          ))}
        </ol>
      )}
      {(onRetry || actions) && (
        <div className="mt-8 flex flex-wrap gap-2.5">
          {onRetry && (
            <Button onClick={onRetry} loading={retrying}>
              {retryLabel}
            </Button>
          )}
          {actions}
        </div>
      )}
      {(code || contact) && (
        <div className="mt-10 border-t pt-4 text-muted-foreground text-sm">
          {contact && <p>{contact}</p>}
          {code && (
            <p className="mt-1 flex items-center gap-1">
              Error id <span className="select-all font-mono text-foreground">{code}</span>
              <CopyButton value={code} label="Copy the error id" />
            </p>
          )}
        </div>
      )}
    </section>
  )
}
