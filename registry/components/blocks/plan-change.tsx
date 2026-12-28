'use client'

import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { cn } from '@/lib/cn'

export interface ChangePlan {
  id: string
  name: string
  /** Price of one period in the smallest unit of the money, such as cents or paise. */
  price: number
  about: string
  /** What it includes, in the same words on every plan, so the differences can be worked out. */
  includes: string[]
  /** Most of each thing, by usage key. Leave one out when there is no limit. */
  limits?: Record<string, number>
}

export interface PlanUsage {
  key: string
  used: number
  /** What happens to the ones over the limit: (3) => "3 people lose access". */
  over: (extra: number, limit: number) => string
}

/** Days as "2026-01-14". */
export interface PlanPeriod {
  start: string
  end: string
}

const DAY = 86_400_000
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

/**
 * A dearer plan starts now and costs the difference for the days that are left.
 * A cheaper one starts when the paid period ends, so nothing is lost and nothing is paid back.
 */
export function planQuote(from: ChangePlan, to: ChangePlan, period: PlanPeriod, today: string) {
  const total = Math.max(1, days(period.start, period.end))
  const left = Math.min(total, Math.max(0, days(today, period.end)))
  const up = to.price > from.price
  const charge = up ? Math.round((to.price * left) / total) : 0
  const credit = up ? Math.round((from.price * left) / total) : 0
  return {
    kind: from.id === to.id ? ('same' as const) : up ? ('up' as const) : ('down' as const),
    daysLeft: left,
    charge,
    credit,
    dueToday: charge - credit,
    later: to.price,
    startsOn: up ? today : period.end,
    renewsOn: period.end,
  }
}

/** What the person gains, loses, and has too much of on the other plan. */
export function planDifference(from: ChangePlan, to: ChangePlan, usage: readonly PlanUsage[] = []) {
  return {
    gained: to.includes.filter((line) => !from.includes.includes(line)),
    lost: from.includes.filter((line) => !to.includes.includes(line)),
    over: usage.flatMap(({ key, used, over }) => {
      const limit = to.limits?.[key]
      return limit !== undefined && used > limit ? [over(used - limit, limit)] : []
    }),
  }
}

export interface PlanChangeProps {
  plans: ChangePlan[]
  current: string
  period: PlanPeriod
  /** "2026-01-02". Take it from the server, which also does the charging. */
  today: string
  usage?: PlanUsage[]
  currency?: string
  locale?: string
  /** "month" or "year". */
  every?: string
  /** What is charged, in words: "the card ending in 4417". */
  paysWith?: ReactNode
  /** Return a sentence to show it as a problem. */
  onChange: (plan: string) => Promise<string | undefined>
  defaultPlan?: string
  /** Starts with a problem showing, for example when the bank's own page sent the person back. */
  defaultProblem?: string
  title?: string
  className?: string
}

/** Another plan, with today's cost, the later cost and what goes away, before anything is pressed. */
export function PlanChange({
  plans,
  current,
  period,
  today,
  usage,
  currency = 'EUR',
  locale = 'en',
  every = 'month',
  paysWith,
  onChange,
  defaultPlan,
  defaultProblem,
  title = 'Change plan',
  className,
}: PlanChangeProps) {
  const id = useId()
  const [picked, setPicked] = useState(defaultPlan ?? current)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(defaultProblem)
  const [done, setDone] = useState('')
  const from = plans.find((p) => p.id === current)
  const to = plans.find((p) => p.id === picked)
  if (!from || !to) return null

  const quote = planQuote(from, to, period, today)
  const { gained, lost, over } = planDifference(from, to, usage)
  const money = (amount: number) => {
    const format = new Intl.NumberFormat(locale, { style: 'currency', currency })
    return format.format(amount / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2))
  }
  const date = (day: string) =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day))

  return (
    <section
      data-slot="plan-change"
      aria-labelledby={id}
      className={cn('@container w-full min-w-0', className)}
    >
      <h2 id={id} className="pb-4 font-semibold text-lg">
        {title}
      </h2>
      <div className="grid items-start gap-x-10 gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <RadioGroup
          aria-labelledby={id}
          value={picked}
          disabled={busy}
          onValueChange={(next) => {
            setPicked(next as string)
            setProblem(undefined)
            setDone('')
          }}
        >
          {plans.map((plan) => (
            <RadioCard
              key={plan.id}
              value={plan.id}
              title={plan.id === current ? `${plan.name}, your plan now` : plan.name}
              aside={`${money(plan.price)} a ${every}`}
              description={plan.about}
            />
          ))}
        </RadioGroup>

        {quote.kind === 'same' ? (
          <p className="text-muted-foreground text-sm @3xl:pt-3.5">
            Nothing changes. {from.name} renews on {date(period.end)} for {money(from.price)}. Pick another
            plan to see what it would cost.
          </p>
        ) : (
          <form
            className="grid min-w-0 gap-6"
            onSubmit={async (event) => {
              event.preventDefault()
              if (busy) return
              setBusy(true)
              setProblem(undefined)
              const answer = await onChange(to.id)
              setBusy(false)
              setProblem(answer)
              if (!answer)
                setDone(
                  quote.kind === 'up'
                    ? `You are on ${to.name} now.`
                    : `You stay on ${from.name} until ${date(quote.startsOn)}, then move to ${to.name}.`,
                )
            }}
          >
            <dl aria-live="polite" className="grid gap-x-6 text-sm">
              <div className="grid gap-1 pb-4">
                <dt>To pay today</dt>
                <dd className="font-semibold text-4xl tabular-nums">{money(quote.dueToday)}</dd>
                <dd className="text-muted-foreground">
                  {quote.kind === 'up'
                    ? `${to.name} for the ${quote.daysLeft} days left costs ${money(quote.charge)}. The ${money(quote.credit)} you already paid for them on ${from.name} comes off.`
                    : `You have paid for ${from.name} until ${date(quote.startsOn)}, so you keep it until then.`}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t py-3">
                <dt>From {date(quote.renewsOn)}</dt>
                <dd className="font-semibold tabular-nums">
                  {money(quote.later)} a {every}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-y py-3">
                <dt>Difference</dt>
                <dd className="tabular-nums">
                  {money(Math.abs(to.price - from.price))} {to.price > from.price ? 'more' : 'less'} a {every}
                </dd>
              </div>
            </dl>

            {over.length > 0 && (
              <Alert variant="warning">
                <AlertTitle>You use more than {to.name} allows</AlertTitle>
                <ul className="grid gap-1">
                  {over.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </Alert>
            )}

            <Lines
              title={quote.kind === 'up' ? 'You get, from today' : 'You also get'}
              lines={gained}
              tone="gain"
            />
            <Lines title={`You no longer have, from ${date(quote.startsOn)}`} lines={lost} tone="loss" />

            {problem && (
              <Alert variant="destructive" role="alert">
                {problem}
              </Alert>
            )}
            <div className="grid justify-items-start gap-2">
              {done ? (
                <p role="status" className="flex items-start gap-2 font-medium text-sm">
                  <CheckIcon aria-hidden weight="bold" className="mt-0.5 size-4 shrink-0 text-success-text" />
                  {done}
                </p>
              ) : (
                <>
                  <Button type="submit" loading={busy} className="w-full whitespace-normal @lg:w-auto">
                    {quote.kind === 'up'
                      ? `Pay ${money(quote.dueToday)} and switch to ${to.name}`
                      : `Switch to ${to.name} on ${date(quote.startsOn)}`}
                  </Button>
                  <p className="text-muted-foreground text-xs">
                    {quote.kind === 'up'
                      ? paysWith && <>Charged to {paysWith}.</>
                      : `You can take this back until ${date(quote.startsOn)}.`}
                  </p>
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

function Lines({ title, lines, tone }: { title: string; lines: string[]; tone: 'gain' | 'loss' }) {
  if (!lines.length) return null
  const Icon = tone === 'gain' ? CheckIcon : MinusIcon
  return (
    <div className="text-sm">
      <h3 className="pb-1.5 font-semibold">{title}</h3>
      <ul className="grid gap-1.5">
        {lines.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <Icon
              aria-hidden
              weight="bold"
              className={cn(
                'mt-0.5 size-4 shrink-0',
                tone === 'gain' ? 'text-success-text' : 'text-muted-foreground',
              )}
            />
            {line}
          </li>
        ))}
      </ul>
    </div>
  )
}
