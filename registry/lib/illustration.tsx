import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/*
 * The style of the set: a two colour print from a small press.
 *
 * Paper    160 by 120 units, the subject between 24 and 136 across and standing on 100.
 * Lines    One plate in the text colour. Every line is 2.5 wide with round ends, details too.
 *          If a detail needs a thinner line, leave it out.
 * Colour   One plate in the brand colour, one or two flat shapes. It sits 4 to the right and 4 down from
 *          the lines, as if the sheet had moved in the press. That slip is the only depth there is:
 *          no shadows, no gradients, no second accent.
 *          A detail inside the colour is left open in the paper colour (stroke-brand-foreground), and it
 *          is placed on the colour, not on the lines.
 * Ground   One pale shape behind it: circle, square, upright or flat. All four have the same area, the
 *          same ones as in Keylines, so every picture has the same weight.
 * Angle    Straight from the front. What leans, leans by 15, 30 or 45 degrees.
 * Count    About a dozen strokes. It has to be readable at 96 pixels.
 * Lines are open where something is in front, because nothing is filled to hide what lies behind.
 */
const D = 98
const SQUARE = (Math.sqrt(Math.PI) / 2) * D
const SHORT = (Math.PI / 4) * D

const grounds = {
  circle: <circle cx={80} cy={60} r={D / 2} />,
  square: <rect x={80 - SQUARE / 2} y={60 - SQUARE / 2} width={SQUARE} height={SQUARE} rx={4} />,
  upright: <rect x={80 - SHORT / 2} y={60 - D / 2} width={SHORT} height={D} rx={4} />,
  flat: <rect x={80 - D / 2} y={60 - SHORT / 2} width={D} height={SHORT} rx={4} />,
}

export interface IllustrationProps extends Omit<ComponentProps<'svg'>, 'children'> {
  /** Say what is in the picture when the text beside it does not. Without it, screen readers skip it. */
  title?: string
}

export function Illustration({
  title,
  ground,
  plate,
  children,
  className,
  ...props
}: IllustrationProps & {
  ground: keyof typeof grounds
  /** The brand colour shapes, drawn in line with the lines. The slip is added here. */
  plate: ReactNode
  children: ReactNode
}) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: hidden from screen readers unless it has a title
    <svg
      data-slot="illustration"
      viewBox="0 0 160 120"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      className={cn('h-auto w-40 max-w-full', className)}
      {...props}
    >
      {title && <title>{title}</title>}
      <g className="fill-brand-soft">{grounds[ground]}</g>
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
