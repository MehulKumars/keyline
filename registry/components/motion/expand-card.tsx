'use client'

import { Dialog } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import { AnimatePresence, type HTMLMotionProps, MotionConfig, motion } from 'motion/react'
import { createContext, type ReactNode, use, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { exit, spring } from '@/lib/motion'

const Context = /* @__PURE__ */ createContext<{ id: string; open: boolean } | null>(null)

function useCard(part: string) {
  const card = use(Context)
  if (!card) throw new Error(`${part} must be inside ExpandCard`)
  return card
}

export interface ExpandCardProps {
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** One item that grows into its own detail view. Put a trigger and a content inside. */
export function ExpandCard({ children, open: controlled, onOpenChange }: ExpandCardProps) {
  const id = useId()
  const [own, setOwn] = useState(false)
  const open = controlled ?? own
  return (
    <Context value={{ id, open }}>
      <MotionConfig reducedMotion="user" transition={spring.settle}>
        <Dialog.Root
          open={open}
          onOpenChange={(next) => {
            setOwn(next)
            onOpenChange?.(next)
          }}
        >
          {children}
        </Dialog.Root>
      </MotionConfig>
    </Context>
  )
}

export function ExpandCardTrigger({
  className,
  children,
  ...props
}: Omit<HTMLMotionProps<'button'>, 'children'> & { children: ReactNode }) {
  const { id } = useCard('ExpandCardTrigger')
  // Outline and shadow would be stretched with the box, so they wait until it is back in its place.
  const [moving, setMoving] = useState(false)
  return (
    <Dialog.Trigger
      data-slot="expand-card-trigger"
      render={
        <motion.button
          layoutId={`${id}-frame`}
          layoutCrossfade={false}
          onLayoutAnimationStart={() => setMoving(true)}
          onLayoutAnimationComplete={() => setMoving(false)}
          data-moving={moving || undefined}
          style={{ borderRadius: 13 }}
          className={cn(
            'panel relative block w-full text-left transition-shadow duration-quick',
            'data-moving:z-10 data-moving:shadow-none data-moving:outline-none data-moving:duration-0',
            className,
          )}
          {...props}
        />
      }
    >
      {children}
    </Dialog.Trigger>
  )
}

/** Wrap the text both views have, such as the title, with the same `name` in each. It travels, unstretched. */
export function ExpandCardShared({ name, className, ...props }: HTMLMotionProps<'div'> & { name: string }) {
  const { id } = useCard('ExpandCardShared')
  return (
    <motion.div
      data-slot="expand-card-shared"
      layout="position"
      layoutId={`${id}-${name}`}
      layoutCrossfade={false}
      className={cn(className)}
      {...props}
    />
  )
}

export interface ExpandCardPictureProps {
  /** Width divided by height of the picture itself. */
  ratio: number
  /** Sets the size of the window the picture is seen through, for example `h-52 w-full`. */
  className?: string
  /** In pixels, because it has to be corrected on every frame. */
  radius?: number
  children: ReactNode
}

/**
 * The picture both views share. The window changes shape, the picture inside keeps its own,
 * so it is cropped on the way and never squashed.
 */
export function ExpandCardPicture({ ratio, className, radius = 0, children }: ExpandCardPictureProps) {
  const { id } = useCard('ExpandCardPicture')
  return (
    <motion.div
      data-slot="expand-card-picture"
      layoutId={`${id}-window`}
      layoutCrossfade={false}
      style={{ borderRadius: radius, containerType: 'size' }}
      className={cn('flex shrink-0 items-center justify-center overflow-clip', className)}
    >
      <motion.div
        layoutId={`${id}-picture`}
        layoutCrossfade={false}
        style={{ aspectRatio: ratio, width: `max(100cqw, calc(100cqh * ${ratio}))` }}
        className="shrink-0 [&>*]:size-full [&>*]:object-cover"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function ExpandCardTitle(props: Dialog.Title.Props) {
  return <Dialog.Title {...props} />
}

/** What only the detail view has. It fades in once the card is on its way, so it is never seen squeezed. */
export function ExpandCardDetail({ className, ...props }: HTMLMotionProps<'div'>) {
  return (
    <motion.div
      data-slot="expand-card-detail"
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.2 } }}
      exit={{ opacity: 0, transition: { duration: 0.08 } }}
      className={cn(className)}
      {...props}
    />
  )
}

export function ExpandCardContent({
  className,
  children,
  ...props
}: Omit<HTMLMotionProps<'div'>, 'children'> & { children: ReactNode }) {
  const { id, open } = useCard('ExpandCardContent')
  return (
    <AnimatePresence>
      {open && (
        <Dialog.Portal keepMounted>
          <Dialog.Backdrop
            render={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: exit }}
              />
            }
            className="fixed inset-0 z-50 bg-overlay"
          />
          <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto overscroll-contain p-4">
            <Dialog.Popup
              data-slot="expand-card-content"
              render={
                <motion.div
                  layoutId={`${id}-frame`}
                  layoutCrossfade={false}
                  style={{ borderRadius: 18 }}
                  {...props}
                />
              }
              className={cn(
                'relative w-full max-w-lg overflow-clip bg-popover text-popover-foreground shadow-lg outline-none',
                className,
              )}
            >
              {children}
              <motion.div
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.12 } }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                className="absolute top-3 right-3"
              >
                <Dialog.Close render={<Button variant="secondary" size="icon-sm" aria-label="Close" />}>
                  <XIcon />
                </Dialog.Close>
              </motion.div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      )}
    </AnimatePresence>
  )
}
