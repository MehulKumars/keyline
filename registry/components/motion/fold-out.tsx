'use client'

import { type MotionValue, motion, useSpring, useTransform } from 'motion/react'
import { Children, type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useBox } from '@/hooks/use-box'
import { cn } from '@/lib/cn'

export interface FoldOutProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The cover first, then what is folded behind it. Two to four panels of the same size. */
  children: ReactNode
  /** On the button: Open the programme. */
  openLabel: string
  closeLabel: string
  defaultOpen?: boolean
  /** Opens by itself once, when most of the cover is in view. Not where it opens downwards, or the page would jump. */
  unfolds?: boolean
  /** Size of one panel, as classes. */
  panelClassName?: string
}

/** Below this many pixels for all panels side by side it opens downwards. */
const fits = (box: number, panel: number, count: number) => box >= panel * count

/**
 * A folded sheet: the cover lies in front, and the panels behind it open like a map. Next to each other
 * where there is room, downwards on a phone. Folded away, the panels cannot be reached with Tab.
 */
export function FoldOut({
  children,
  openLabel,
  closeLabel,
  defaultOpen = false,
  unfolds = false,
  panelClassName = 'h-80 w-56',
  className,
  ...props
}: FoldOutProps) {
  const panels = Children.toArray(children)
  const [open, setOpen] = useState(defaultOpen)
  const root = useRef<HTMLDivElement>(null)
  const cover = useRef<HTMLDivElement>(null)
  const room = useBox(root)
  const panel = useBox(cover)
  const beside = !room || !panel || fits(room.width, panel.width, panels.length)
  const still = useRef(false)
  /** 1 is folded, 0 lies flat. */
  const fold = useSpring(defaultOpen ? 0 : 1, { stiffness: 130, damping: 21, mass: 0.9 })

  useEffect(() => {
    still.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still.current) fold.jump(open ? 0 : 1)
    else fold.set(open ? 0 : 1)
  }, [open, fold])

  useEffect(() => {
    const front = cover.current
    if (!unfolds || !beside || !front) return
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        seen.disconnect()
        setOpen(true)
      },
      { threshold: 0.8 },
    )
    seen.observe(front)
    return () => seen.disconnect()
  }, [unfolds, beside])

  const length = panel ? (beside ? panel.width : panel.height) : 0
  // Each panel stands at the same angle to the wall, so the sheet is as long as their shadows together.
  const long = useTransform(fold, (f) => length * (1 + (panels.length - 1) * Math.cos(f * (Math.PI / 2))))

  return (
    <div ref={root} data-slot="fold-out" className={cn('grid w-full gap-4', className)} {...props}>
      <motion.div
        style={panel ? (beside ? { width: long, height: panel.height } : { height: long }) : undefined}
        className="perspective-distant relative [perspective-origin:30%_40%]"
      >
        <Panel
          panels={panels}
          at={0}
          open={open}
          fold={fold}
          beside={beside}
          size={panelClassName}
          coverRef={cover}
        />
      </motion.div>
      <Button
        variant="outline"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="justify-self-start"
      >
        {open ? closeLabel : openLabel}
      </Button>
    </div>
  )
}

interface PanelProps {
  panels: ReactNode[]
  at: number
  open: boolean
  fold: MotionValue<number>
  beside: boolean
  size: string
  coverRef?: ComponentProps<'div'>['ref']
}

/** Every panel hangs on the edge of the one before, so one angle moves the whole sheet. */
function Panel({ panels, at, open, fold, beside, size, coverRef }: PanelProps) {
  // The first hinge opens by a right angle, all others by twice that, one to the front and one to the back.
  const turn = useTransform(fold, (f) => (at === 0 ? 0 : (at === 1 ? 90 : 180) * f * (at % 2 ? 1 : -1)))
  const back = useTransform(turn, (t) => -t)
  const shade = useTransform(fold, (f) => (at === 0 ? 0 : Math.min(1, f * 1.4) * (at % 2 ? 0.34 : 0.16)))
  const away = useTransform(fold, (f) => (at > 0 && f > 0.995 ? 'hidden' : 'visible'))
  return (
    <motion.div
      ref={coverRef}
      inert={at > 0 && !open}
      style={{
        ...(beside ? { rotateY: turn } : { rotateX: back }),
        visibility: away,
        transformOrigin: beside ? '0% 50%' : '50% 0%',
      }}
      className={cn(
        '[transform-style:preserve-3d]',
        size,
        at > 0 && 'absolute',
        at > 0 && (beside ? 'top-0 left-full' : 'top-full left-0'),
      )}
    >
      <div
        className={cn(
          'relative size-full overflow-clip bg-card text-card-foreground shadow-sm',
          at === 0 && (beside ? 'rounded-l-lg' : 'rounded-t-lg'),
          at === panels.length - 1 && (beside ? 'rounded-r-lg' : 'rounded-b-lg'),
        )}
      >
        {panels[at]}
        <motion.span
          aria-hidden="true"
          style={{ opacity: shade }}
          className="pointer-events-none absolute inset-0 bg-foreground"
        />
      </div>
      {at + 1 < panels.length && (
        <Panel panels={panels} at={at + 1} open={open} fold={fold} beside={beside} size={size} />
      )}
    </motion.div>
  )
}
