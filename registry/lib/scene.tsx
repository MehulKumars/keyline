import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/*
 * The wide sheet of the illustration set. Read `illustration.tsx` first: lines, colour, slip and angles are
 * the same. What differs:
 *
 * Paper    480 by 160 units, the things between 24 and 456 across and standing on 140.
 * Colour   Two to four flat shapes, far apart, so the eye walks through the picture.
 * Ground   One pale field from 60 to 420 across. Things may stand outside it.
 * Count    Four to six things. It has to be readable at 96 pixels high.
 */
export interface SceneProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** Say what is in the picture when the text beside it does not. Without it, screen readers skip it. */
  title?: string
}

export function Scene({
  title,
  plate,
  children,
  className,
  ...props
}: SceneProps & {
  /** The brand colour shapes, drawn in line with the lines. The slip is added here. */
  plate: ReactNode
  children: ReactNode
}) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: hidden from screen readers unless it has a title
    <svg
      data-slot="scene"
      viewBox="0 0 480 160"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      className={cn('h-auto w-full max-w-3xl', className)}
      {...props}
    >
      {title && <title>{title}</title>}
      <rect x={60} y={14} width={360} height={124} rx={4} className="fill-brand-soft" />
      <g className="fill-brand" transform="translate(4 4)">
        {plate}
      </g>
      <g
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-foreground"
      >
        {children}
      </g>
    </svg>
  )
}
