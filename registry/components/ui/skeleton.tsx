import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * A grey stand-in the size of what is coming. Give it a width and height, or use `lines` for text.
 * It is hidden from screen readers: put aria-busy on the region that is loading.
 */
export function Skeleton({
  className,
  shape = 'block',
  lines = 1,
  ...props
}: ComponentProps<'div'> & {
  shape?: 'block' | 'text' | 'circle'
  /** Number of text lines. The last one is shorter. */
  lines?: number
}) {
  const bone = cn(
    'relative block overflow-hidden bg-secondary-hover',
    'after:absolute after:inset-0 after:-translate-x-full after:animate-[mw-shimmer_1.6s_var(--ease-in-out)_infinite] after:bg-linear-to-r after:from-transparent after:via-foreground/6 after:to-transparent motion-reduce:after:hidden',
    shape === 'block' && 'h-4 w-full rounded-md',
    shape === 'text' && 'h-3 w-full rounded-xs',
    shape === 'circle' && 'size-10 rounded-full',
  )
  return (
    <>
      <style href="mw-skeleton" precedence="default">
        {'@keyframes mw-shimmer{to{translate:100% 0}}'}
      </style>
      {shape === 'text' && lines > 1 ? (
        <div data-slot="skeleton" aria-hidden className={cn('grid w-full gap-2', className)} {...props}>
          {Array.from({ length: lines }, (_, i) => (
            <span key={i} className={cn(bone, i === lines - 1 && 'w-3/5')} />
          ))}
        </div>
      ) : (
        <div data-slot="skeleton" aria-hidden className={cn(bone, className)} {...props} />
      )}
    </>
  )
}
