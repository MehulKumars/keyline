'use client'

import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

const TONE = {
  destructive: { Icon: WarningCircleIcon, ink: 'text-destructive-text', word: 'Problem' },
  warning: { Icon: WarningIcon, ink: 'text-warning-text', word: 'Warning' },
  info: { Icon: InfoIcon, ink: 'text-info-text', word: 'Note' },
}

export interface AttentionItem {
  id: string
  tone: keyof typeof TONE
  /** What is wrong, as a sentence someone can act on. */
  title: ReactNode
  /** Since when, how much, what it touches. */
  detail?: ReactNode
  /** One button that starts the fix. */
  action?: ReactNode
}

export interface OverviewFigure {
  label: string
  value: ReactNode
  /** What it is compared with, in words. */
  note?: ReactNode
}

export interface OverviewProps {
  /** Most urgent first. */
  attention: AttentionItem[]
  attentionTitle?: string
  /** Shown when nothing needs attention. Say what was checked. */
  clear?: ReactNode
  /** The one figure this screen is about, with its history. */
  lead: OverviewFigure & { chart?: ReactNode }
  /** The other figures, as lines to read down. */
  figures: OverviewFigure[]
  figuresTitle?: string
  loading?: boolean
  className?: string
}

/** First what needs a person, then one figure with its history, then the rest as a list. */
export function Overview({
  attention,
  attentionTitle = 'Needs attention',
  clear = 'Nothing needs you right now.',
  lead,
  figures,
  figuresTitle = 'Also today',
  loading,
  className,
}: OverviewProps) {
  return (
    <div data-slot="overview" aria-busy={loading || undefined} className={cn('@container w-full', className)}>
      <section aria-label={attentionTitle}>
        {!loading && attention.length === 0 ? (
          <p className="flex items-center gap-2 border-y py-3 text-sm">
            <CheckCircleIcon aria-hidden weight="fill" className="size-4.5 shrink-0 text-success-text" />
            {clear}
          </p>
        ) : (
          <>
            <h2 className="flex items-baseline gap-2 pb-2 font-semibold text-sm">
              {attentionTitle}
              {!loading && (
                <span className="font-normal text-muted-foreground tabular-nums">{attention.length}</span>
              )}
            </h2>
            <ul className="divide-y divide-border border-y">
              {loading
                ? [0, 1].map((i) => (
                    <li key={i} className="flex h-13 items-center gap-3">
                      <Skeleton shape="circle" className="size-4.5" />
                      <Skeleton shape="text" className="max-w-80" />
                    </li>
                  ))
                : attention.map(({ id, tone, title, detail, action }) => {
                    const { Icon, ink, word } = TONE[tone]
                    return (
                      <li
                        key={id}
                        className="flex flex-wrap items-start gap-x-3 gap-y-2 py-2.5 text-sm @3xl:items-center"
                      >
                        <Icon
                          aria-label={word}
                          weight="fill"
                          className={cn('mt-px size-4.5 shrink-0 @3xl:mt-0', ink)}
                        />
                        <div className="grid min-w-0 flex-1 basis-56 gap-x-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] @3xl:items-baseline">
                          <span className="font-medium">{title}</span>
                          {detail && <span className="text-muted-foreground">{detail}</span>}
                        </div>
                        {action && <div className="self-center pl-7.5 @md:pl-0">{action}</div>}
                      </li>
                    )
                  })}
            </ul>
          </>
        )}
      </section>

      <div className="grid gap-x-10 gap-y-8 pt-8 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-label={lead.label} className="grid min-w-0 content-start gap-4">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
            <dl>
              <dt className="text-muted-foreground text-sm">{lead.label}</dt>
              <dd className="font-semibold text-4xl tabular-nums">
                {loading ? <Skeleton className="my-1.5 h-9 w-36" /> : lead.value}
              </dd>
            </dl>
            {lead.note && !loading && <p className="pb-1 text-muted-foreground text-sm">{lead.note}</p>}
          </div>
          {loading ? <Skeleton className="h-36" /> : lead.chart}
        </section>
        <section aria-labelledby="overview-figures">
          <h2 id="overview-figures" className="pb-1 font-semibold text-sm">
            {figuresTitle}
          </h2>
          <dl className="divide-y divide-border">
            {figures.map((f) => (
              <div key={f.label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5 text-sm">
                <dt>{f.label}</dt>
                <dd className="text-right font-semibold text-base tabular-nums">
                  {loading ? <Skeleton shape="text" className="w-12" /> : f.value}
                </dd>
                {f.note && !loading && <dd className="col-span-2 text-muted-foreground text-xs">{f.note}</dd>}
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  )
}
