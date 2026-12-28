'use client'

import { CaretLeftIcon } from '@phosphor-icons/react'
import { motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

function scrollerOf(node: HTMLElement | null) {
  for (let el = node?.parentElement; el; el = el.parentElement)
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el
  return null
}

export interface ScreenHeaderProps {
  title: string
  /** One short line under the large title. It scrolls away with it. */
  description?: ReactNode
  /** Where back goes, in one word: the title of the screen before. */
  backLabel?: string
  onBack?: () => void
  /** One action at most. More belong in a menu. */
  action?: ReactNode
  className?: string
}

/**
 * The top of a phone screen. Put it first inside the box that scrolls: the large title shrinks
 * into the bar as the content goes under it.
 */
export function ScreenHeader({
  title,
  description,
  backLabel = 'Back',
  onBack,
  action,
  className,
}: ScreenHeaderProps) {
  const large = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const progress = useMotionValue(0)
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const node = large.current
    if (!node) return
    const box = scrollerOf(node)
    const target = box ?? window
    const onScroll = () => {
      const top = box ? box.scrollTop : window.scrollY
      const next = Math.min(1, Math.max(0, top / Math.max(1, node.offsetHeight - 8)))
      progress.set(next)
      setStuck(next >= 1)
    }
    onScroll()
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => target.removeEventListener('scroll', onScroll)
  }, [progress])

  const scale = useTransform(progress, [0, 1], [1, still ? 1 : 0.72])
  const fade = useTransform(progress, [0.45, 0.9], [1, 0])
  const small = useTransform(progress, [0.7, 1], [0, 1])
  const lift = useTransform(progress, [0.7, 1], [still ? 0 : 8, 0])
  // With nothing to press in the bar it takes no room, and only fades in over the content.
  const bare = !onBack && !action

  return (
    <>
      <div
        data-slot="screen-header"
        data-stuck={stuck || undefined}
        className={cn(
          'sticky top-0 z-10 shrink-0 border-transparent bg-background pt-[var(--safe-top,env(safe-area-inset-top,0px))]',
          !bare && 'border-b transition-[border-color] duration-quick data-stuck:border-border',
          className,
        )}
      >
        <motion.div
          style={{ opacity: bare ? small : 1 }}
          className={cn(
            'grid min-h-12 grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-2 px-2',
            bare && 'pointer-events-none absolute inset-x-0 top-full border-b bg-inherit',
          )}
        >
          <div className="flex min-w-0">
            {onBack && (
              <Button
                variant="ghost"
                size="sm"
                className="hit-area min-w-0 px-2 text-brand-text"
                onClick={onBack}
              >
                <CaretLeftIcon aria-hidden weight="bold" />
                <span className="truncate">{backLabel}</span>
              </Button>
            )}
          </div>
          <motion.p
            aria-hidden
            style={{ opacity: small, y: lift }}
            className="truncate font-semibold text-base"
          >
            {title}
          </motion.p>
          <div className="flex min-w-0 justify-end">{action}</div>
        </motion.div>
      </div>
      <motion.div
        ref={large}
        style={{ opacity: fade, scale }}
        className={cn('grid shrink-0 origin-bottom-left gap-1 px-5 pb-4', bare ? 'pt-5' : 'pt-1')}
      >
        <h1 className="type-display text-balance break-words text-3xl">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </motion.div>
    </>
  )
}
