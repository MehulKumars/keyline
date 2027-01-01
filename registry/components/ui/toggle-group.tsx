'use client'

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group'
import { motion, useReducedMotion } from 'motion/react'
import { createContext, use, useId, useState } from 'react'
import { toggleClass } from '@/components/ui/toggle'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

const Segmented = /* @__PURE__ */ createContext<{ value: readonly string[]; pill: string } | null>(null)

export type ToggleGroupProps = Omit<ToggleGroupPrimitive.Props<string>, 'className'> & {
  className?: string
  /**
   * `segmented` keeps one chosen, with a pill that slides to it. Give it a `value` or a `defaultValue`.
   * `plain` is a row of toggles; add `multiple` to press several.
   */
  variant?: 'segmented' | 'plain'
}

export function ToggleGroup({
  className,
  variant = 'segmented',
  value,
  defaultValue,
  onValueChange,
  ...props
}: ToggleGroupProps) {
  const [own, setOwn] = useState<readonly string[]>(defaultValue ?? [])
  const current = value ?? own
  const pill = useId()
  const segmented = variant === 'segmented'
  return (
    <Segmented value={segmented ? { value: current, pill } : null}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        value={current}
        onValueChange={(next, details) => {
          // A segmented control always keeps one option chosen.
          if (segmented && next.length === 0) return
          setOwn(next)
          onValueChange?.(next, details)
        }}
        className={cn(
          'inline-flex max-w-full items-center',
          segmented
            ? 'h-control-md gap-0.5 rounded-md bg-accent p-[0.1875rem] dark:bg-muted'
            : 'flex-wrap gap-1',
          className,
        )}
        {...props}
      />
    </Segmented>
  )
}

export function ToggleGroupItem({
  className,
  children,
  value,
  ...props
}: Omit<TogglePrimitive.Props<string>, 'className' | 'value'> & { className?: string; value: string }) {
  const segmented = use(Segmented)
  const still = useReducedMotion()
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      value={value}
      className={cn(
        toggleClass,
        segmented &&
          'relative isolate h-full min-w-0 flex-auto rounded-sm hover:bg-transparent data-pressed:bg-transparent data-pressed:text-foreground',
        className,
      )}
      {...props}
    >
      {segmented?.value.includes(value) && (
        <motion.span
          layoutId={segmented.pill}
          transition={still ? { duration: 0 } : spring.snap}
          className="absolute inset-0 -z-10 rounded-sm border border-border-strong bg-background shadow-xs dark:bg-accent"
        />
      )}
      {children}
    </TogglePrimitive>
  )
}
