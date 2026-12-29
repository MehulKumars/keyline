'use client'

import { CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface SlideConfirmProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What happens, with the amount or the name in it: "Slide to pay 48.60 euros". */
  children: ReactNode
  /** May return a promise. The handle waits at the end, and goes back if it fails. */
  onConfirm: () => unknown
  /** While the promise runs. */
  working?: ReactNode
  /** The past form: Paid. */
  done: ReactNode
  /** Shown after it failed. */
  failed?: ReactNode
  disabled?: boolean
}

/** Past this share of the way it counts, and the handle goes the rest by itself. */
const ENOUGH = 0.86

/**
 * Slide the handle to the end to confirm. For phones, where a tap happens by accident and holding feels
 * long. With keys, the right arrow moves it and Enter asks for a second press, so nobody has to drag.
 */
export function SlideConfirm({
  children,
  onConfirm,
  working = 'One moment',
  done,
  failed = 'That did not work. Slide again.',
  disabled,
  className,
  ...props
}: SlideConfirmProps) {
  const [state, setState] = useState<'rest' | 'again' | 'working' | 'done' | 'failed'>('rest')
  const track = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const grip = useRef<number | null>(null)
  const moved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const x = useMotionValue(0)
  /** 0 at the start, 1 at the end. */
  const share = useMotionValue(0)
  const words = useTransform(share, [0, 0.55], [1, 0])
  const fill = useTransform(x, (at) => `calc(${at}px + var(--handle) + var(--rim) * 2)`)
  useEffect(() => () => clearTimeout(timer.current), [])

  const room = () => {
    const [t, h] = [track.current, handle.current]
    return t && h ? Math.max(1, t.clientWidth - h.offsetWidth - h.offsetLeft * 2) : 1
  }
  const place = (to: number) => {
    const end = room()
    const at = Math.min(end, Math.max(0, to))
    x.set(at)
    share.set(at / end)
    return at / end
  }
  const glide = (to: number) =>
    animate(x, to * room(), {
      ...spring.snap,
      onUpdate: (at) => share.set(at / room()),
    })

  const confirm = async () => {
    if (state === 'working' || state === 'done') return
    grip.current = null
    clearTimeout(timer.current)
    glide(1)
    try {
      const work = onConfirm()
      if (work instanceof Promise) {
        setState('working')
        await work
      }
      setState('done')
    } catch {
      setState('failed')
      glide(0)
    }
  }
  const open = !disabled && state !== 'working' && state !== 'done'

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (!open || e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    x.stop()
    grip.current = e.clientX - x.get()
    moved.current = false
    if (state !== 'rest') setState('rest')
  }
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (grip.current === null) return
    const to = e.clientX - grip.current
    if (Math.abs(to) > 4) moved.current = true
    place(to)
  }
  const up = () => {
    if (grip.current === null) return
    grip.current = null
    if (share.get() >= ENOUGH) confirm()
    else glide(0)
  }
  // Enter, Space and screen readers send a click without a drag. That alone must not pay a bill.
  const click = () => {
    if (!open || moved.current) {
      moved.current = false
      return
    }
    if (state === 'again') return confirm()
    setState('again')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState((s) => (s === 'again' ? 'rest' : s)), 5000)
  }
  const key = (e: KeyboardEvent) => {
    if (!open || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
    e.preventDefault()
    const to = share.get() + (e.key === 'ArrowRight' ? 0.2 : -0.2)
    if (to >= 0.99) confirm()
    else glide(Math.max(0, to))
  }

  const says = { rest: children, again: 'Press again to confirm', working, done, failed }[state]

  return (
    <div
      ref={track}
      data-slot="slide-confirm"
      data-state={state}
      className={cn(
        'relative isolate h-(--track) w-full max-w-sm select-none overflow-clip rounded-full bg-sunken shadow-[inset_0_0_0_1px_var(--border)]',
        '[--handle:calc(var(--track)-var(--rim)*2)] [--rim:--spacing(1)] [--track:--spacing(14)]',
        disabled && 'opacity-45',
        className,
      )}
      {...props}
    >
      <motion.div
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0 left-0 -z-10 rounded-full bg-brand-soft transition-colors duration-base',
          state === 'done' && 'bg-success-soft',
        )}
        style={{ width: fill }}
      />
      <motion.span
        className={cn(
          'pointer-events-none absolute inset-y-0 right-4 left-[calc(var(--track)+--spacing(1))] -z-10 grid place-items-center text-center font-medium text-sm',
          state === 'failed' && 'text-destructive-text',
        )}
        style={{ opacity: state === 'rest' ? words : 1 }}
      >
        {state !== 'done' && says}
      </motion.span>
      {state === 'done' && (
        <span className="absolute inset-0 -z-10 grid place-items-center font-medium text-sm text-success-text">
          {done}
        </span>
      )}
      <motion.button
        ref={handle}
        type="button"
        aria-disabled={!open || undefined}
        disabled={disabled}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          grip.current = null
          glide(0)
        }}
        onClick={click}
        onKeyDown={key}
        style={{ x }}
        className={cn(
          'absolute top-(--rim) left-(--rim) grid size-(--handle) touch-none place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-base',
          open && 'cursor-grab active:cursor-grabbing',
          state === 'done' && 'bg-background text-success-text shadow-xs',
        )}
      >
        <span className="sr-only">{state === 'done' ? done : state === 'working' ? working : children}</span>
        <span aria-hidden="true" className="grid place-items-center [&_svg]:size-5">
          {state === 'working' ? (
            <Spinner />
          ) : state === 'done' ? (
            <CheckIcon weight="bold" />
          ) : (
            <CaretRightIcon weight="bold" />
          )}
        </span>
      </motion.button>
      <span role="status" className="sr-only">
        {state === 'again' || state === 'failed' || state === 'done' ? says : ''}
      </span>
    </div>
  )
}
