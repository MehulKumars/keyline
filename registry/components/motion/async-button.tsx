'use client'

import { CheckIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Swap } from '@/components/motion/swap'
import { Button, type ButtonProps } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

type State = 'rest' | 'working' | 'done' | 'failed'

export interface AsyncButtonProps extends Omit<ButtonProps, 'onClick' | 'loading' | 'children'> {
  /** The work. The button follows the promise: it waits, then says that it worked or that it did not. */
  onClick: () => Promise<unknown>
  children: ReactNode
  /** While it runs. The same verb: Saving. */
  working: string
  /** For a moment after it worked. The same verb again: Saved. */
  done: string
  /** Stays after it failed, until the next press. Say what to do: Try again. */
  failed?: string
  /** The error, so that you can say near the button what went wrong. */
  onFail?: (error: unknown) => void
}

/** Work that is quicker than this never shows the spinner, because a flash looks like a fault. */
const PATIENCE = 180

/**
 * A button for work that takes time. It says in its own place what is happening, keeps its width through
 * all four states, and cannot be pressed twice. When it worked, colour runs out from the middle once.
 */
export function AsyncButton({
  onClick,
  children,
  working,
  done,
  failed = 'Try again',
  onFail,
  className,
  ...props
}: AsyncButtonProps) {
  const [state, setState] = useState<State>('rest')
  const root = useRef<HTMLButtonElement>(null)
  const busy = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
      clearTimeout(timer.current)
    }
  }, [])

  const press = async () => {
    if (busy.current) return
    busy.current = true
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('working'), PATIENCE)
    try {
      await onClick()
      if (!here.current) return
      clearTimeout(timer.current)
      setState('done')
      timer.current = setTimeout(() => setState('rest'), 1800)
    } catch (error) {
      if (!here.current) return
      clearTimeout(timer.current)
      setState('failed')
      onFail?.(error)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        root.current?.animate?.(
          { translate: ['0', '-5px', '4px', '-2px', '0'] },
          { duration: 320, easing: 'ease-out' },
        )
    } finally {
      busy.current = false
    }
  }

  const label = (
    <Swap
      value={state}
      states={{
        rest: children,
        working: (
          <>
            <Spinner /> {working}
          </>
        ),
        done: (
          <>
            <CheckIcon weight="bold" /> {done}
          </>
        ),
        failed,
      }}
      className="gap-2"
    />
  )

  return (
    <Button
      ref={root}
      data-slot="async-button"
      data-state={state}
      aria-busy={state === 'working' || undefined}
      aria-disabled={state === 'working' || undefined}
      onClick={press}
      className={cn('group/async relative overflow-clip', className)}
      {...props}
    >
      {label}
      {/* The same label in the colour of success, uncovered from the middle. */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute -inset-px flex items-center justify-center gap-2 bg-success-soft text-success-text',
          'transition-[clip-path] duration-panel ease-out [clip-path:circle(0%_at_50%_50%)]',
          'group-data-[state=done]/async:[clip-path:circle(120%_at_50%_50%)]',
          'motion-reduce:transition-none',
        )}
      >
        <CheckIcon weight="bold" /> {done}
      </span>
      <span role="status" className="sr-only">
        {{ rest: '', working, done, failed: `That did not work. ${failed}` }[state]}
      </span>
    </Button>
  )
}
