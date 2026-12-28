'use client'

import { motion, useReducedMotion } from 'motion/react'
import type { ComponentProps, ReactNode } from 'react'
import { StepControls, useSteps } from '@/components/blocks/step-through'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'

export interface AlgorithmItem {
  /** Stays with the value when it moves. */
  id: string
  value: string | number
}

export interface AlgorithmStep {
  /** What is decided or moved, in one sentence. */
  say: ReactNode
  /** The row in its order now. */
  items: AlgorithmItem[]
  /** Names under the row and the place each one points at, starting at 0. */
  pointers?: Record<string, number>
  /** Places that are compared right now. */
  look?: number[]
  /** Places that are final. */
  settled?: number[]
  /** Places that are ruled out. */
  out?: number[]
}

export interface AlgorithmViewProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  steps: AlgorithmStep[]
  /** Milliseconds per step while playing. */
  every?: number
  start?: number
}

const ROW = 1.625

/** Which row each pointer hangs in: a lower one when a neighbour is already there. */
function hang(pointers: Record<string, number> = {}) {
  const rows: Record<string, number> = {}
  for (const [name, at] of Object.entries(pointers)) {
    const near = Object.keys(rows).filter((other) => Math.abs((pointers[other] ?? 0) - at) <= 1)
    let row = 0
    while (near.some((other) => rows[other] === row)) row += 1
    rows[name] = row
  }
  return rows
}

/** A row of values and the pointers under it, moved by the steps you give. */
export function AlgorithmView({
  title,
  steps: list,
  every = 1800,
  start,
  className,
  ...props
}: AlgorithmViewProps) {
  const steps = useSteps(list.length, { every, start })
  const still = useReducedMotion()
  const step = list[steps.at]
  if (!step) return null

  const before = list[steps.at - 1]?.items ?? step.items
  const count = step.items.length
  const names = [...new Set(list.flatMap((s) => Object.keys(s.pointers ?? {})))]
  const move = still ? { duration: 0 } : spring.settle
  // Always in the order of the first step, so React keeps each value and only its place changes.
  const items = (list[0]?.items ?? []).map((item) => ({
    ...item,
    place: step.items.findIndex((x) => x.id === item.id),
    from: before.findIndex((x) => x.id === item.id),
  }))
  const rows = hang(step.pointers)
  const deepest = Math.max(0, ...list.flatMap((x) => Object.values(hang(x.pointers))))
  // Values that trade places need room above the row.
  const swaps = list.some((x) => x.items.some((item, i) => item.id !== list[0]?.items[i]?.id))
  const slot = { width: `${100 / count}%` }

  return (
    <section
      data-slot="algorithm-view"
      aria-label={title}
      onKeyDown={steps.onKeyDown}
      className={cn('panel min-w-0 overflow-hidden rounded-xl', className)}
      {...props}
    >
      <h3 className="px-5 pt-4 font-semibold text-sm">{title}</h3>
      <div className={cn('px-4 pb-5 sm:px-8', swaps ? 'pt-12' : 'pt-6')}>
        <p className="sr-only">
          The row is {step.items.map((x) => x.value).join(', ')}.
          {Object.entries(step.pointers ?? {}).map(([name, at]) => ` ${name} is at place ${at}.`)}
        </p>
        <div aria-hidden className="mx-auto" style={{ maxWidth: `${count * 4.25}rem` }}>
          <div className="relative h-13">
            {items.map((item) => {
              const { place, from } = item
              if (place < 0) return null
              const travels = from !== place && from >= 0
              const look = step.look?.includes(place)
              const settled = step.settled?.includes(place)
              const out = step.out?.includes(place)
              return (
                <motion.div
                  key={item.id}
                  initial={false}
                  // What goes to the right passes over the row, so two that trade places never run through each other.
                  animate={{
                    x: `${place * 100}%`,
                    y: travels && !still ? [0, place > from ? -40 : 0, 0] : 0,
                  }}
                  transition={{ x: move, y: still ? { duration: 0 } : { duration: 0.45 } }}
                  className={cn('absolute inset-y-0 left-0 px-0.75', travels && place > from && 'z-10')}
                  style={slot}
                >
                  <div
                    className={cn(
                      'grid size-full place-items-center rounded-md border bg-card font-medium text-lg tabular-nums transition-colors duration-base',
                      look && 'border-active font-semibold ring-1 ring-active',
                      settled && 'border-success-line bg-success-soft text-success-text',
                      out && 'border-dashed bg-transparent text-muted-foreground',
                    )}
                  >
                    {item.value}
                  </div>
                </motion.div>
              )
            })}
          </div>
          <div className="mt-1.5 flex text-muted-foreground text-xs tabular-nums">
            {step.items.map((item, i) => (
              <span key={item.id} className="flex-1 text-center">
                {i}
              </span>
            ))}
          </div>
          {names.length > 0 && (
            <div className="relative mt-1" style={{ height: `${deepest * ROW + 2.125}rem` }}>
              {names.map((name) => {
                const at = step.pointers?.[name]
                const depth = (rows[name] ?? 0) * ROW
                return (
                  <motion.div
                    key={name}
                    initial={false}
                    animate={{ x: `${(at ?? 0) * 100}%`, opacity: at === undefined ? 0 : 1 }}
                    transition={move}
                    className="absolute top-0 left-0 flex flex-col items-center"
                    // The line of a lower name passes behind the names above it.
                    style={{ ...slot, zIndex: 9 - (rows[name] ?? 0) }}
                  >
                    <span className="w-0.5 bg-foreground" style={{ height: `${depth + 0.5}rem` }} />
                    <span className="relative rounded-sm bg-foreground px-1.5 py-0.5 font-medium font-mono text-background text-xs">
                      {name}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
        <p
          aria-live={steps.playing ? 'off' : 'polite'}
          className="mx-auto mt-6 min-h-[3em] max-w-[52ch] text-pretty text-center"
        >
          {step.say}
        </p>
      </div>
      <StepControls steps={steps} className="border-t px-3 py-2.5 pr-5" />
    </section>
  )
}
