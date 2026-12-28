import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** What a list, table or page shows before it has anything: what goes here and the first step. */
export function Empty({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty"
      className={cn('flex w-full flex-col items-center gap-2 px-6 py-12 text-center', className)}
      {...props}
    />
  )
}

/** One large icon or a small drawing. */
export function EmptyMedia({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-media"
      aria-hidden
      className={cn('mb-2 text-muted-foreground [&>svg]:size-10', className)}
      {...props}
    />
  )
}

export function EmptyTitle({
  className,
  as: Tag = 'h3',
  ...props
}: ComponentProps<'h3'> & { as?: 'h1' | 'h2' | 'h3' | 'h4' | 'div' }) {
  return (
    <Tag
      data-slot="empty-title"
      className={cn('wrap-break-word max-w-full font-semibold text-lg', className)}
      {...props}
    />
  )
}

export function EmptyDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="empty-description"
      className={cn('wrap-break-word max-w-[44ch] text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

export function EmptyActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-actions"
      className={cn('mt-4 flex flex-wrap items-center justify-center gap-2', className)}
      {...props}
    />
  )
}
