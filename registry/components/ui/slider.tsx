'use client'

import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from '@/lib/cn'

export type SliderProps = Omit<SliderPrimitive.Root.Props, 'className'> & {
  className?: string
  /** Name for each thumb, read by screen readers. Not needed for one thumb inside a Field with a label. */
  thumbLabels?: string[]
  /** Wording for the bubble, such as `(n) => `₹${n}``. */
  formatValue?: (value: number) => string
}

/** Pick a rough number by dragging. The value shows above the thumb while it moves. */
export function Slider({ className, thumbLabels = [], formatValue = String, ...props }: SliderProps) {
  const given = props.value ?? props.defaultValue
  const range = Array.isArray(given) && given.length > 1
  const labels = range && thumbLabels.length < 2 ? ['Minimum', 'Maximum'] : [thumbLabels[0], thumbLabels[1]]
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      thumbAlignment="edge"
      className={cn('group/slider w-full data-disabled:opacity-45', className)}
      {...props}
    >
      <SliderPrimitive.Control className="flex h-control-md w-full touch-none select-none items-center">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="h-1.5 w-full rounded-full bg-secondary-hover"
        >
          <SliderPrimitive.Indicator className="rounded-full bg-active" />
          {labels.slice(0, range ? 2 : 1).map((label, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              getAriaLabel={label ? () => label : undefined}
              getAriaValueText={(_, value) => formatValue(value)}
              className="hit-area-small size-4.5 cursor-grab rounded-full border-2 border-active bg-background shadow-sm transition-[scale] duration-press active:cursor-grabbing has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2 data-dragging:scale-110"
              render={(thumb, state) => (
                <div {...thumb}>
                  {thumb.children}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-sm bg-foreground px-1.5 py-0.5 font-medium text-background text-xs tabular-nums opacity-0 transition-[opacity,translate] duration-quick group-data-dragging/slider:translate-y-0 group-data-dragging/slider:opacity-100 [:focus-visible~&]:translate-y-0 [:focus-visible~&]:opacity-100"
                  >
                    {formatValue(state.values[index] ?? 0)}
                  </span>
                </div>
              )}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}
