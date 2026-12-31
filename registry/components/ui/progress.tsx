'use client'

import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import { cn } from '@/lib/cn'

export interface ProgressProps extends Omit<ProgressPrimitive.Root.Props, 'className' | 'children'> {
  className?: string
  /** What is being done. Shown above the bar; pass aria-label instead to hide it. */
  label?: string
  /** Shows the percentage at the right. */
  showValue?: boolean
}

/** How far a task has got. `value={null}` when the length is not known. */
export function Progress({
  className,
  label,
  showValue,
  value,
  min = 0,
  max = 100,
  ...props
}: ProgressProps) {
  const done = value === null ? null : Math.min(1, Math.max(0, (value - min) / (max - min || 1)))
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      min={min}
      max={max}
      className={cn('grid w-full gap-2 text-sm', className)}
      {...props}
    >
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-3">
          {label && (
            <ProgressPrimitive.Label className="min-w-0 truncate font-medium">
              {label}
            </ProgressPrimitive.Label>
          )}
          {showValue && done !== null && (
            <span aria-hidden className="ml-auto text-muted-foreground tabular-nums">
              {Math.round(done * 100)}%
            </span>
          )}
        </div>
      )}
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="rtl:-scale-x-100 relative h-1.5 overflow-hidden rounded-full bg-secondary-hover"
      >
        <style href="mw-progress" precedence="default">
          {'@keyframes mw-indeterminate{from{translate:-100% 0}to{translate:250% 0}}'}
        </style>
        <span
          className={cn(
            'absolute inset-y-0 left-0 rounded-full bg-active',
            done === null
              ? 'w-2/5 animate-[mw-indeterminate_1.4s_var(--ease-in-out)_infinite] motion-reduce:w-full motion-reduce:animate-pulse'
              : 'w-full transition-transform duration-panel ease-out',
          )}
          style={done === null ? undefined : { transform: `translateX(${(done - 1) * 100}%)` }}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}
