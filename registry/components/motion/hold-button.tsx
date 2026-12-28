'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { Swap } from '@/components/motion/swap'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

export interface HoldButtonProps extends Omit<ComponentProps<'button'>, 'onClick'> {
  onConfirm: () => void
  /** Milliseconds. Under 600 it can happen by accident, over 2000 it is a punishment. */
  duration?: number
  size?: VariantProps<typeof buttonVariants>['size']
  /** Shown for a moment after a press that was too short. */
  hint?: ReactNode
  /** Stays after it is confirmed. Use the past form of the label: Deleted. */
  done?: ReactNode
}

/**
 * Hold with the mouse, a finger, Space or Enter. Screen readers send a plain click that cannot be held,
 * so there it asks for a second press instead.
 */
export function HoldButton({
  onConfirm,
  duration = 1100,
  size,
  hint = 'Keep holding',
  done,
  disabled,
  className,
  style,
  children,
  ...props
}: HoldButtonProps) {
  const [state, setState] = useState<'rest' | 'holding' | 'short' | 'again' | 'done'>('rest')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const held = useRef(false)
  useEffect(() => () => clearTimeout(timer.current), [])

  const confirm = () => {
    held.current = false
    setState(done ? 'done' : 'rest')
    onConfirm()
  }
  const press = () => {
    if (disabled || state === 'done' || held.current) return
    held.current = true
    setState('holding')
    clearTimeout(timer.current)
    timer.current = setTimeout(confirm, duration)
  }
  const release = () => {
    if (!held.current) return
    held.current = false
    setState('short')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('rest'), 1400)
  }
  const clicked = () => {
    if (state === 'again') return confirm()
    setState('again')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('rest'), 5000)
  }

  const label = (
    <Swap
      value={state === 'short' ? 'hint' : state === 'again' ? 'again' : state === 'done' ? 'done' : 'label'}
      states={
        { label: children, hint, again: 'Press again', ...(done ? { done } : null) } as Record<
          string,
          ReactNode
        >
      }
      className="gap-2"
    />
  )

  return (
    <button
      type="button"
      data-slot="hold-button"
      data-holding={state === 'holding' || undefined}
      data-done={state === 'done' || undefined}
      disabled={disabled}
      aria-disabled={state === 'done' || undefined}
      onPointerDown={(e) => {
        if (e.button === 0) press()
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        if (!e.repeat) press()
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          release()
        }
      }}
      // A real pointer click has a count. A click made by assistive technology has none.
      onClick={(e) => e.detail === 0 && state !== 'done' && clicked()}
      className={cn(
        buttonVariants({ size }),
        'group/hold touch-manipulation bg-destructive-soft text-destructive-text [-webkit-touch-callout:none]',
        'hover:bg-destructive-soft data-done:cursor-default data-done:active:scale-100',
        className,
      )}
      style={{ '--hold': `${duration}ms`, ...style } as CSSProperties}
      {...props}
    >
      {label}
      {/* The same label again in the strong colour, uncovered from the left. */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 flex items-center justify-center rounded-[inherit] bg-destructive text-destructive-foreground',
          'transition-[clip-path] duration-base ease-out [clip-path:inset(0_100%_0_0)]',
          'group-data-holding/hold:duration-(--hold) group-data-holding/hold:ease-linear group-data-holding/hold:[clip-path:inset(0)]',
          'group-data-done/hold:duration-0 group-data-done/hold:[clip-path:inset(0)]',
        )}
      >
        {label}
      </span>
      <span role="status" className="sr-only">
        {state === 'again' ? 'Press again to confirm' : ''}
      </span>
    </button>
  )
}
