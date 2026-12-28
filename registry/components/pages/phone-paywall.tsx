'use client'

import { CheckIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { PhoneStage } from '@/components/blocks/phone-stage'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { cn } from '@/lib/cn'

export interface PaywallPlan {
  id: string
  name: string
  /** With the currency and the period: "24.00 € a year". */
  price: string
  note?: string
  /** One sentence that stands above the button: how much, when, and that it goes on. */
  terms: string
  /** What is paid and when, in order. The first line is today. */
  charges: { when: string; what: string; amount?: string }[]
}

/** Everything on the screen. Prices and dates come from the store in your product. */
export const paywallContent = {
  name: 'Slackwater',
  title: 'See the tide two weeks ahead',
  text: 'Slackwater stays free for the spots you swim at now. Plus pays for the forecast data.',
  features: [
    { name: 'Tide times', free: '3 spots', paid: 'All 412' },
    { name: 'Days ahead', free: '3', paid: '14' },
    { name: 'Swim log', free: true, paid: true },
    { name: 'Water temperature', free: true, paid: true },
    { name: 'Rough water warning', free: false, paid: true },
  ] as { name: string; free: string | boolean; paid: string | boolean }[],
  plans: [
    {
      id: 'year',
      name: 'Yearly',
      price: '24.00 € a year',
      note: '14 days to try it first',
      terms: 'Nothing today. 24.00 € on 11 January, then every year until you cancel.',
      charges: [
        { when: 'Today', what: 'Plus opens', amount: '0.00 €' },
        { when: '9 January', what: 'We remind you' },
        { when: '11 January', what: 'First year, then every year until you cancel', amount: '24.00 €' },
      ],
    },
    {
      id: 'month',
      name: 'Monthly',
      price: '3.00 € a month',
      terms: '3.00 € today, then every month until you cancel.',
      charges: [
        { when: 'Today', what: 'Plus opens', amount: '3.00 €' },
        { when: '28 January', what: 'Then every month until you cancel', amount: '3.00 €' },
      ],
    },
  ] as PaywallPlan[],
}

function Has({ value }: { value: string | boolean }) {
  if (typeof value === 'string') return value
  return value ? (
    <>
      <CheckIcon aria-hidden weight="bold" className="mx-auto size-4" />
      <span className="sr-only">Yes</span>
    </>
  ) : (
    <span className="text-muted-foreground">No</span>
  )
}

export interface PhonePaywallProps {
  content?: typeof paywallContent
  state?: 'offer' | 'buying' | 'declined' | 'nothing-to-restore' | 'bought'
  plan?: string
  /** Runs the purchase. Resolve with false when the store said no. */
  onBuy?: (plan: string) => Promise<boolean>
  /** Looks for an earlier purchase. Resolve with false when there is none. */
  onRestore?: () => Promise<boolean>
  onClose?: () => void
  className?: string
}

const later = () => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 1200))

/** What costs money, what does not, and on which day. Fills its parent. */
export function PhonePaywall({
  content = paywallContent,
  state: start = 'offer',
  plan: startPlan,
  onBuy = later,
  onRestore = async () => !(await later()),
  onClose,
  className,
}: PhonePaywallProps) {
  const [state, setState] = useState<NonNullable<PhonePaywallProps['state']> | 'restoring'>(start)
  const [id, setId] = useState(startPlan ?? content.plans[0]?.id ?? '')
  const plan = content.plans.find((p) => p.id === id)
  const busy = state === 'buying' || state === 'restoring'
  const free = plan?.charges[0]?.amount?.startsWith('0')

  if (state === 'bought')
    return (
      <div className={cn('flex h-full min-h-0 flex-col bg-background', className)}>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-[max(4rem,env(safe-area-inset-top))] pb-6">
          <h1 className="type-display text-3xl" role="status">
            Plus is open
          </h1>
          <p className="pt-3 text-muted-foreground">
            You see 14 days at all 412 spots. This is what happens with your money:
          </p>
          <Charges plan={plan} />
          <p className="pt-6 text-muted-foreground text-sm">
            Cancel in Settings, under Plus. It takes two taps, and what you paid for stays open until its last
            day.
          </p>
        </div>
        <div className="shrink-0 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button size="lg" className="w-full" onClick={onClose}>
            Show the next 14 days
          </Button>
        </div>
      </div>
    )

  return (
    <div className={cn('flex h-full min-h-0 flex-col bg-background', className)}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
        <div className="-mx-2 flex items-center justify-between">
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <XIcon />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            loading={state === 'restoring'}
            disabled={state === 'buying'}
            onClick={async () => {
              setState('restoring')
              setState((await onRestore()) ? 'bought' : 'nothing-to-restore')
            }}
          >
            Restore a purchase
          </Button>
        </div>
        <h1 className="type-display pt-2 text-3xl">{content.title}</h1>
        <p className="pt-2 text-muted-foreground">{content.text}</p>

        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <td />
              <th scope="col" className="w-18 py-2 text-center font-medium">
                Free
              </th>
              <th scope="col" className="w-18 rounded-t-lg bg-brand-soft py-2 text-center font-semibold">
                Plus
              </th>
            </tr>
          </thead>
          <tbody>
            {content.features.map((f) => (
              <tr key={f.name} className="border-b last:border-0">
                <th scope="row" className="py-2 pr-3 text-left font-normal">
                  {f.name}
                </th>
                <td className="py-2 text-center tabular-nums">
                  <Has value={f.free} />
                </td>
                <td className="bg-brand-soft py-2 text-center font-medium tabular-nums">
                  <Has value={f.paid} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <RadioGroup value={id} onValueChange={setId} aria-label="How to pay" className="grid gap-2 pt-5">
          {content.plans.map((p) => (
            <RadioCard
              key={p.id}
              value={p.id}
              title={p.name}
              aside={p.price}
              description={p.note}
              disabled={busy}
            />
          ))}
        </RadioGroup>
        <Charges plan={plan} />
      </div>

      <div className="grid shrink-0 gap-2 border-t bg-background px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {state === 'declined' && (
          <Alert variant="destructive">
            <AlertTitle>Your card was declined</AlertTitle>
            <AlertDescription>Nothing was charged. Try another card in the store.</AlertDescription>
          </Alert>
        )}
        {state === 'nothing-to-restore' && (
          <Alert>
            <AlertTitle>No earlier purchase here</AlertTitle>
            <AlertDescription>Sign in to the store with the account that bought Plus.</AlertDescription>
          </Alert>
        )}
        <p aria-live="polite" className="text-sm">
          {plan?.terms}
        </p>
        <Button
          size="lg"
          loading={state === 'buying'}
          disabled={state === 'restoring'}
          onClick={async () => {
            setState('buying')
            setState((await onBuy(id)) ? 'bought' : 'declined')
          }}
        >
          {free ? 'Try 14 days for nothing' : `Pay ${plan?.price}`}
        </Button>
        <Button size="lg" variant="secondary" disabled={busy} onClick={onClose}>
          Stay on Free
        </Button>
      </div>
    </div>
  )
}

/** The days on which something happens with the money. */
function Charges({ plan }: { plan?: PaywallPlan }) {
  return (
    <ol aria-label="When you pay" className="pt-5 text-sm">
      {plan?.charges.map((c, i) => (
        <li key={c.when} className="relative flex gap-3 pb-4 pl-6 last:pb-0">
          {i < plan.charges.length - 1 && (
            <span
              aria-hidden
              className="absolute top-3 bottom-[-0.5rem] left-[0.3125rem] w-px bg-border-strong"
            />
          )}
          <span
            aria-hidden
            className={cn(
              'absolute top-1.5 left-0 size-[0.6875rem] rounded-full border-2 border-brand bg-background',
              i === 0 && 'bg-brand',
            )}
          />
          <span className="grid min-w-0 flex-1">
            <span className="font-medium">{c.when}</span>
            <span className="text-muted-foreground">{c.what}</span>
          </span>
          {c.amount && <span className="font-medium tabular-nums">{c.amount}</span>}
        </li>
      ))}
    </ol>
  )
}

/** The offer, the same screen after the store said no, and what stands there once it is paid. */
export function PhonePaywallScreens() {
  return (
    <PhoneStage
      screens={[
        { label: 'What is free and what is paid', render: () => <PhonePaywall /> },
        {
          label: 'Monthly, and the card was declined',
          render: () => <PhonePaywall plan="month" state="declined" />,
        },
        { label: 'After paying', render: () => <PhonePaywall state="bought" /> },
      ]}
    />
  )
}
