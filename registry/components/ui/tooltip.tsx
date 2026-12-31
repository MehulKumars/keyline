'use client'

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import {
  createContext,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
} from 'react'
import { cn } from '@/lib/cn'

/** Wrap the app once. The first tooltip waits, its neighbours then appear at once. */
export function TooltipProvider({ delay = 500, timeout = 400, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} timeout={timeout} {...props} />
}

const Control = /* @__PURE__ */ createContext<RefObject<HTMLElement | null> | null>(null)

export function Tooltip<Payload>(props: TooltipPrimitive.Root.Props<Payload>) {
  const control = useRef<HTMLElement>(null)
  return (
    <Control value={control}>
      <TooltipPrimitive.Root {...props} />
    </Control>
  )
}

export function TooltipTrigger<Payload>({
  ref,
  ...props
}: Omit<TooltipPrimitive.Trigger.Props<Payload>, 'ref'> & { ref?: Ref<HTMLElement> }) {
  const control = use(Control)
  const both = useCallback(
    (element: HTMLElement | null) => {
      if (control) control.current = element
      if (typeof ref === 'function') return ref(element)
      if (ref) ref.current = element
    },
    [control, ref],
  )
  return <TooltipPrimitive.Trigger ref={both} {...props} />
}

/** Lets a screen reader say the tooltip after the control's name, unless it only repeats that name. */
function Description({ id }: { id: string }) {
  const control = use(Control)
  useLayoutEffect(() => {
    const element = control?.current
    const words = document.getElementById(id)?.textContent?.trim()
    if (!element || !words || words === (element.ariaLabel ?? element.textContent)?.trim()) return
    const before = element.getAttribute('aria-describedby')
    element.setAttribute('aria-describedby', before ? `${before} ${id}` : id)
    return () => {
      if (before) element.setAttribute('aria-describedby', before)
      else element.removeAttribute('aria-describedby')
    }
  }, [control, id])
  return null
}

export function TooltipContent({
  className,
  children,
  shortcut,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  ...props
}: Omit<TooltipPrimitive.Popup.Props, 'className'> &
  Pick<TooltipPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset'> & {
    className?: string
    /** Keys that do the same as the control, for example "Ctrl B". */
    shortcut?: ReactNode
  }) {
  const own = useId()
  const id = props.id ?? own
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner className="z-50" side={side} align={align} sideOffset={sideOffset}>
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          role="tooltip"
          className={cn(
            'flex max-w-64 items-center gap-2 rounded-sm bg-foreground px-2 py-1 font-medium text-background text-xs shadow-md',
            'origin-(--transform-origin) transition-[opacity,scale] duration-press ease-out',
            'data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-instant:transition-none',
            className,
          )}
          {...props}
          id={id}
        >
          <Description id={id} />
          {children}
          {shortcut && <kbd className="font-sans opacity-70">{shortcut}</kbd>}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}
