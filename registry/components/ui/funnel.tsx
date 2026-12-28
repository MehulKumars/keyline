'use client'

import { useState } from 'react'
import { ChartFigure, ChartPlot, plainNumber } from '@/lib/chart-base'
import { cn } from '@/lib/cn'

export interface FunnelStep {
  name: string
  value: number
  /** What happened to those who went no further, such as "closed the page". Reads after the number. */
  lost?: string
  /** What people did to be counted here, such as "paid the deposit". Reads after "33% of all visitors". */
  reached?: string
}

export interface FunnelProps {
  label: string
  steps: FunnelStep[]
  /** Who is counted, in the plural: "visitors", "orders". */
  unit: string
  format?: (value: number) => string
  className?: string
}

const percent = (part: number, whole: number) => {
  const share = whole ? (part / whole) * 100 : 0
  return share > 0 && share < 1 ? 'under 1%' : `${Math.round(share)}%`
}

/** Steps people go through, with the loss between them in words. The biggest loss stands out. */
export function Funnel({ label, steps, unit, format = plainNumber, className }: FunnelProps) {
  const [at, setAt] = useState<number | null>(null)
  const first = steps[0]?.value ?? 0
  const losses = steps.map((s, i) => (i < steps.length - 1 ? s.value - (steps[i + 1]?.value ?? 0) : 0))
  const worst = losses.indexOf(Math.max(...losses, 1))
  const lossWords = (i: number) => {
    const step = steps[i] as FunnelStep
    const lost = losses[i] as number
    if (lost <= 0) return `All ${unit} went on`
    return `${format(lost)} ${step.lost ?? 'stopped here'}, ${percent(lost, step.value)} of this step`
  }
  const reach = (i: number) => {
    const share = `${percent(steps[i]?.value ?? 0, first)} of all ${unit}`
    if (steps[i]?.reached) return `${share} ${steps[i]?.reached}`
    return i === steps.length - 1 ? `${share} got to the end` : `${steps[i]?.name}: ${share}`
  }

  return (
    <ChartFigure
      data-slot="funnel"
      label={label}
      empty={!first}
      className={className}
      table={{
        head: ['Step', unit, 'Share of the first step', 'Lost before the next'],
        rows: steps.map((s, i) => [
          s.name,
          format(s.value),
          percent(s.value, first),
          i < steps.length - 1 ? lossWords(i) : 'Last step',
        ]),
      }}
    >
      <ChartPlot
        label={label}
        count={steps.length}
        at={at}
        onAt={setAt}
        say={(i) =>
          `${steps[i]?.name}: ${format(steps[i]?.value ?? 0)}. ${reach(i)}.${i < steps.length - 1 ? ` ${lossWords(i)}.` : ''}`
        }
      >
        {steps.map((step, i) => (
          <div key={step.name} onPointerEnter={() => setAt(i)}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="min-w-0 truncate font-medium" title={step.name}>
                {step.name}
              </span>
              <span className="font-medium tabular-nums">{format(step.value)}</span>
            </div>
            <div className={cn('mt-1.5 h-5 rounded-r-sm bg-muted')}>
              <div
                className={cn(
                  'h-full min-w-0.5 rounded-r-sm bg-chart-1',
                  at === i && 'outline-2 outline-foreground outline-offset-1',
                )}
                style={{ width: `${(step.value / first) * 100}%` }}
              />
            </div>
            {i < steps.length - 1 && (
              <p
                className={cn(
                  'my-1 ml-1 border-l-2 py-2 pl-3 text-sm tabular-nums',
                  i === worst ? 'border-foreground font-medium' : 'border-border text-muted-foreground',
                )}
              >
                {lossWords(i)}
              </p>
            )}
          </div>
        ))}
      </ChartPlot>
      <figcaption className="mt-4 text-muted-foreground text-sm tabular-nums">
        {reach(at ?? steps.length - 1)}
      </figcaption>
    </ChartFigure>
  )
}
