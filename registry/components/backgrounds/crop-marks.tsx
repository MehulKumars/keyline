import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export interface CropMarksProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Pixels between the outer edge and the trim. Give the parent at least this much padding. */
  bleed?: number
  /** Round targets in the middle of each side, used to line up the plates. */
  targets?: boolean
  /** The strip of test colours, here the chart colours of the theme. */
  bar?: boolean
  tone?: 'quiet' | 'ink'
}

/** What a printer leaves around a sheet: where to cut, how to line up, and whether the colours are right. */
export function CropMarks({
  bleed = 28,
  targets = true,
  bar = true,
  tone = 'quiet',
  className,
  ...props
}: CropMarksProps) {
  const reach = bleed - 7
  const near = { width: reach, height: 1 }
  const tall = { width: 1, height: reach }
  const ends = [
    { top: bleed, left: 0, ...near },
    { top: bleed, right: 0, ...near },
    { bottom: bleed, left: 0, ...near },
    { bottom: bleed, right: 0, ...near },
    { left: bleed, top: 0, ...tall },
    { left: bleed, bottom: 0, ...tall },
    { right: bleed, top: 0, ...tall },
    { right: bleed, bottom: 0, ...tall },
  ]
  const middle = bleed / 2 - 7
  return (
    <div
      data-slot="crop-marks"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10',
        tone === 'ink' ? 'text-foreground' : 'text-input',
        className,
      )}
      {...props}
    >
      {ends.map((style, i) => (
        <i key={i} className="absolute bg-current" style={style} />
      ))}
      {targets && (
        <>
          <Target className="left-1/2 -translate-x-1/2" style={{ top: middle }} />
          <Target className="left-1/2 -translate-x-1/2" style={{ bottom: middle }} />
          <Target className="top-1/2 -translate-y-1/2" style={{ left: middle }} />
          <Target className="top-1/2 -translate-y-1/2" style={{ right: middle }} />
        </>
      )}
      {bar && (
        <div className="absolute flex" style={{ bottom: bleed / 2 - 5, right: bleed + 12 }}>
          {['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-foreground'].map(
            (c) => (
              <i key={c} className={cn('size-2.5', c)} />
            ),
          )}
        </div>
      )}
    </div>
  )
}

function Target({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <svg
      viewBox="0 0 14 14"
      aria-hidden="true"
      className={cn('absolute size-3.5', className)}
      fill="none"
      stroke="currentColor"
      {...props}
    >
      <circle cx="7" cy="7" r="4" />
      <path d="M7 0v14M0 7h14" />
    </svg>
  )
}
