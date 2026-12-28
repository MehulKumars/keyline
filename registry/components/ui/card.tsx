import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** A panel for one thing that stands on its own. Never put a card inside a card. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('panel flex min-w-0 flex-col gap-4 py-5 [--card-x:--spacing(5)]', className)}
      {...props}
    />
  )
}

/** Title and description, with an optional CardAction held at the top right. */
export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'grid auto-rows-min gap-1 px-(--card-x) has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-action]:gap-x-3',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({
  className,
  as: Tag = 'h3',
  ...props
}: ComponentProps<'h3'> & {
  /** Heading level. Pick the one that follows the heading above the card. */
  as?: 'h2' | 'h3' | 'h4' | 'div'
}) {
  return (
    <Tag
      data-slot="card-title"
      className={cn('wrap-break-word min-w-0 font-semibold text-base', className)}
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="card-description" className={cn('text-muted-foreground text-sm', className)} {...props} />
  )
}

export function CardAction({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('min-w-0 px-(--card-x)', className)} {...props} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex flex-wrap items-center gap-2 px-(--card-x)', className)}
      {...props}
    />
  )
}
