'use client'

import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card'
import { cn } from '@/lib/cn'

export function PreviewCard<Payload>(props: PreviewCardPrimitive.Root.Props<Payload>) {
  return <PreviewCardPrimitive.Root {...props} />
}

/** Renders a link. The card is extra: everything in it must also be on the page the link opens. */
export function PreviewCardTrigger<Payload>(props: PreviewCardPrimitive.Trigger.Props<Payload>) {
  return <PreviewCardPrimitive.Trigger {...props} />
}

export function PreviewCardContent({
  className,
  side = 'bottom',
  align = 'center',
  sideOffset = 8,
  ...props
}: Omit<PreviewCardPrimitive.Popup.Props, 'className'> &
  Pick<PreviewCardPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset'> & { className?: string }) {
  return (
    <PreviewCardPrimitive.Portal>
      <PreviewCardPrimitive.Positioner
        className="z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
      >
        <PreviewCardPrimitive.Popup
          data-slot="preview-card-content"
          className={cn(
            'grid w-72 max-w-[calc(100vw-1rem)] gap-2 rounded-lg bg-popover p-4 text-popover-foreground text-sm shadow-md outline-none',
            'origin-(--transform-origin) transition-[opacity,scale] duration-base ease-out data-ending-style:duration-press',
            'data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100',
            className,
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}
