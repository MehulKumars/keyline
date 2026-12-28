'use client'

import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react'
import { MotionConfig, motion, type PanInfo, useReducedMotion } from 'motion/react'
import { Children, type ComponentProps, type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface StackCardsProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** What the deck is: "Questions for the viewing". */
  label: string
  /** One element per card. The tallest one sets the height, so the deck never changes size. */
  children: ReactNode
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
}

/** How far a card has to be pulled, counting the speed it is let go with. */
const FAR = 90

/**
 * Swipe left for the next card and right to get the last one back, the way pages turn. The two cards
 * underneath show that there is more, and near the end there are fewer of them.
 */
export function StackCards({
  label,
  children,
  index: controlled,
  defaultIndex = 0,
  onIndexChange,
  className,
  ...props
}: StackCardsProps) {
  const cards = Children.toArray(children)
  const calm = useReducedMotion()
  const [own, setOwn] = useState(defaultIndex)
  const at = Math.min(Math.max(0, controlled ?? own), Math.max(0, cards.length - 1))

  const turn = (by: number) => {
    const next = Math.min(cards.length - 1, Math.max(0, at + by))
    if (next === at) return
    setOwn(next)
    onIndexChange?.(next)
  }

  const letGo = (_: unknown, { offset, velocity }: PanInfo) => {
    const reach = offset.x + velocity.x * 0.15
    if (Math.abs(reach) > FAR) turn(reach < 0 ? 1 : -1)
  }

  if (cards.length === 0) return null

  return (
    <MotionConfig reducedMotion="user" transition={spring.settle}>
      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: arrow keys work from any control inside */}
      <section
        data-slot="stack-cards"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.target instanceof Element && e.target.closest('input, textarea, select, [role=slider]'))
            return
          if (e.key === 'ArrowRight') turn(1)
          else if (e.key === 'ArrowLeft') turn(-1)
          else return
          e.preventDefault()
        }}
        className={cn('grid w-full gap-4', className)}
        {...props}
      >
        <div className="grid pb-5">
          {cards.map((card, i) => {
            const under = i - at
            const top = under === 0
            return (
              <motion.div
                // biome-ignore lint/suspicious/noArrayIndexKey: a deck keeps its order
                key={i}
                inert={!top}
                initial={false}
                animate={
                  under < 0
                    ? // Without travel it fades where it lies, or it would be seen for a moment beside the deck.
                      { x: calm ? 0 : -340, y: 0, rotate: calm ? 0 : -5, scale: 1, opacity: 0 }
                    : {
                        x: 0,
                        y: Math.min(under, 3) * 10,
                        rotate: 0,
                        scale: 1 - Math.min(under, 3) * 0.045,
                        opacity: under > 2 ? 0 : 1,
                      }
                }
                drag={top && cards.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={{ left: at < cards.length - 1 ? 0.9 : 0.12, right: at > 0 ? 0.5 : 0.12 }}
                onDragEnd={letGo}
                style={{ zIndex: cards.length - i }}
                className={cn(
                  'panel grid origin-bottom select-none outline-2 outline-background outline-offset-1 [grid-area:1/1]',
                  top && cards.length > 1 && 'cursor-grab active:cursor-grabbing',
                )}
              >
                {/* Cards below show their edge and not their text, which would only be noise. */}
                <div
                  className={cn('transition-opacity duration-base', under > 0 ? 'opacity-0' : 'opacity-100')}
                >
                  {card}
                </div>
              </motion.div>
            )
          })}
        </div>
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="icon"
            aria-label="Card before"
            disabled={at === 0}
            focusableWhenDisabled
            onClick={() => turn(-1)}
          >
            <ArrowLeftIcon />
          </Button>
          <p aria-live="polite" className="text-muted-foreground text-sm tabular-nums">
            {at + 1} of {cards.length}
          </p>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next card"
            disabled={at === cards.length - 1}
            focusableWhenDisabled
            onClick={() => turn(1)}
          >
            <ArrowRightIcon />
          </Button>
        </div>
      </section>
    </MotionConfig>
  )
}
