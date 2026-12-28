import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface SwapProps<K extends string> extends Omit<ComponentProps<'span'>, 'children'> {
  /** Which state shows now. */
  value: K
  /** Everything it can show. All of them are laid out, so the widest one sets the size and nothing moves. */
  states: Record<K, ReactNode>
  align?: 'start' | 'center' | 'end'
}

/** Crossfades between icons or short words in one place. The hidden ones are kept from screen readers. */
export function Swap<K extends string>({
  value,
  states,
  align = 'center',
  className,
  ...props
}: SwapProps<K>) {
  return (
    <span
      data-slot="swap"
      className={cn(
        'inline-grid items-center',
        { start: 'justify-items-start', center: 'justify-items-center', end: 'justify-items-end' }[align],
        className,
      )}
      {...props}
    >
      {(Object.entries(states) as [K, ReactNode][]).map(([key, content]) => (
        <span
          key={key}
          aria-hidden={key !== value || undefined}
          data-shown={key === value || undefined}
          className={cn(
            'inline-flex items-center gap-[inherit] whitespace-nowrap [grid-area:1/1]',
            // A little blur hides the moment where both are half visible.
            'transition-[opacity,scale,filter] duration-base ease-out',
            'not-data-shown:scale-75 not-data-shown:opacity-0 not-data-shown:blur-[3px] not-data-shown:duration-quick',
            'motion-reduce:not-data-shown:scale-100 motion-reduce:not-data-shown:blur-none',
          )}
        >
          {content}
        </span>
      ))}
    </span>
  )
}
