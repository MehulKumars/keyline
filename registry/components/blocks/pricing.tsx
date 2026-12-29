'use client'

import { CheckIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface Plan {
  name: string
  /** Who it is for, in a few words: "One room, just starting". */
  suits: string
  /** The price of one month. 0 is shown as Free. */
  monthly: number
  /** The price of a whole year. Leave it out when there is only a monthly price. */
  yearly?: number
  /** One button. Make it `primary` on one plan only. */
  action: ReactNode
}

export interface PricingProps {
  title: string
  intro?: ReactNode
  plans: Plan[]
  /** What you get. One value per plan: words, a number, or true and false. */
  rows: { label: string; values: (string | boolean)[] }[]
  /** Costs and limits people would otherwise find out later. */
  notIncluded?: string[]
  /** ISO code, such as EUR. */
  currency?: string
  /** Words beside Yearly, such as "two months free". Must be true for every plan. */
  yearlyNote?: string
  /** `h1` when the prices are the page and not one section of it. */
  as?: 'h1' | 'h2'
  className?: string
}

type Period = 'monthly' | 'yearly'

function Price({
  plan,
  period,
  currency,
  className,
}: {
  plan: Plan
  period: Period
  currency: string
  className?: string
}) {
  const yearly = period === 'yearly' && plan.yearly !== undefined
  const amount = yearly ? (plan.yearly as number) : plan.monthly
  const whole = Number.isInteger(amount)
  const text = new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    minimumFractionDigits: whole ? 0 : 2,
  }).format(amount)
  return (
    <p className="flex items-baseline gap-1.5">
      <span className={cn('type-display text-foreground text-3xl', className)}>
        {amount === 0 ? 'Free' : text}
      </span>
      {amount > 0 && (
        <span className="font-normal text-muted-foreground text-sm">{yearly ? 'a year' : 'a month'}</span>
      )}
    </p>
  )
}

const Yes = () => (
  <>
    <CheckIcon aria-hidden weight="bold" className="size-4 text-brand-text" />
    <span className="sr-only">Yes</span>
  </>
)

function NotIncluded({ items, className }: { items: string[]; className?: string }) {
  return (
    <div className={className}>
      <h3 className="font-semibold">Not included</h3>
      <ul className="mt-2 grid gap-1.5 text-muted-foreground">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

export function Pricing({
  title,
  intro,
  plans,
  rows,
  notIncluded = [],
  currency = 'USD',
  yearlyNote,
  as: Heading = 'h2',
  className,
}: PricingProps) {
  const [period, setPeriod] = useState<Period>('monthly')
  const only = plans.length === 1 ? plans[0] : undefined

  const periods = plans.some((p) => p.yearly !== undefined) && (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        aria-label="Pay"
        value={[period]}
        onValueChange={([next]) => next && setPeriod(next as Period)}
      >
        <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
        <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
      </ToggleGroup>
      {yearlyNote && <span className="text-muted-foreground text-sm">Yearly: {yearlyNote}</span>}
    </div>
  )

  const Below = Heading === 'h1' ? 'h2' : 'h3'
  const head = (
    <div>
      <Heading className="type-display max-w-[22ch] text-4xl">{title}</Heading>
      {intro && <div className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{intro}</div>}
    </div>
  )

  if (only)
    return (
      <section
        data-slot="pricing"
        className={cn(
          'mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-20 gap-y-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-2',
          className,
        )}
      >
        <div className="grid content-start justify-items-start gap-7">
          {head}
          <Price plan={only} period={period} currency={currency} className="text-6xl" />
          {periods}
          {only.action}
          <p className="text-muted-foreground">{only.suits}</p>
        </div>
        <div className="grid content-start gap-9">
          <dl className="border-t">
            {rows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-6 border-b py-3">
                <dt>{r.label}</dt>
                <dd className="flex min-w-0 items-center self-center text-right font-medium">
                  {r.values[0] === true ? <Yes /> : r.values[0] || 'No'}
                </dd>
              </div>
            ))}
          </dl>
          {notIncluded.length > 0 && <NotIncluded items={notIncluded} />}
        </div>
      </section>
    )

  return (
    <section
      data-slot="pricing"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-24', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        {head}
        {periods}
      </div>

      {/* Wide: one table, so every row can be read across. */}
      <Table containerClassName="mt-12 max-md:hidden" className="table-fixed text-base">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-0">
              <span className="sr-only">What you get</span>
            </TableHead>
            {plans.map((p) => (
              <TableHead key={p.name} className="whitespace-normal px-4 pb-6 align-top">
                <div className="font-semibold text-foreground text-lg">{p.name}</div>
                <div className="mt-0.5 min-h-[2lh] font-normal text-sm">{p.suits}</div>
                <div className="my-4">
                  <Price plan={p} period={period} currency={currency} />
                </div>
                <div className="grid *:w-full">{p.action}</div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.label} className="[tbody>&]:hover:*:bg-background">
              <TableHead
                scope="row"
                className="whitespace-normal py-3 pl-0 text-left font-normal text-foreground"
              >
                {r.label}
              </TableHead>
              {r.values.map((v, i) => (
                <TableCell key={plans[i]?.name} className="px-4">
                  {v === true ? <Yes /> : v || <span className="text-muted-foreground">No</span>}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Phone: one plan after the other. A table this wide would hide two of three prices. */}
      <ul className="mt-8 grid gap-12 md:hidden">
        {plans.map((p, i) => (
          <li key={p.name} className="grid gap-4 border-t pt-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Below className="font-semibold text-lg">{p.name}</Below>
                <p className="text-muted-foreground text-sm">{p.suits}</p>
              </div>
              <div className="shrink-0">
                <Price plan={p} period={period} currency={currency} />
              </div>
            </div>
            <div className="grid *:w-full">{p.action}</div>
            <dl className="grid gap-2 text-sm">
              {rows
                .filter((r) => r.values[i])
                .map((r) => (
                  <div key={r.label} className="flex items-baseline justify-between gap-6">
                    <dt className="text-muted-foreground">{r.label}</dt>
                    <dd className="flex min-w-0 items-center self-center text-right font-medium">
                      {r.values[i] === true ? <Yes /> : r.values[i]}
                    </dd>
                  </div>
                ))}
            </dl>
          </li>
        ))}
      </ul>
      {notIncluded.length > 0 && <NotIncluded items={notIncluded} className="mt-10 max-w-[60ch]" />}
    </section>
  )
}
