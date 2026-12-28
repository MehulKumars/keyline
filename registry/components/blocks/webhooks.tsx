'use client'

import {
  CaretDownIcon,
  CheckCircleIcon,
  PauseCircleIcon,
  WarningCircleIcon,
  WebhooksLogoIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/cn'

export interface HookAttempt {
  id: string
  event: string
  /** When it was sent, in words: "Today, 14:02". */
  at: string
  /** The status their server answered with. `null` when nothing answered. */
  status: number | null
  /** How long the answer took, in milliseconds. */
  took?: number
  /** What was sent. */
  body?: string
  /** What came back. */
  answer?: string
  test?: boolean
  /** When it is tried again, in words: "in 12 minutes". */
  retry?: string
}

export interface Webhook {
  id: string
  url: string
  events: string[]
  on: boolean
  /** Newest first. */
  attempts: HookAttempt[]
}

export const arrived = ({ status }: Pick<HookAttempt, 'status'>) =>
  status !== null && status >= 200 && status < 300

/** How an address is doing, from its latest attempts. */
export function hookHealth({ on, attempts }: Pick<Webhook, 'on' | 'attempts'>) {
  if (!on) return { state: 'off' as const, failed: 0 }
  const first = attempts.findIndex(arrived)
  const failed = first < 0 ? attempts.length : first
  return {
    state: !attempts.length ? ('new' as const) : failed ? ('failing' as const) : ('fine' as const),
    failed,
  }
}

/** What an answer means and where to look. `null` is no answer at all. */
export function explainStatus(status: number | null) {
  if (status === null)
    return 'Nothing answered within 10 seconds. Check that the address is right and open to the internet.'
  if (status >= 200 && status < 300) return 'It arrived.'
  if (status >= 300 && status < 400)
    return 'The address points somewhere else. We do not follow, so enter the final address.'
  if (status === 401 || status === 403)
    return 'Your server refused us. Check the signing secret and any firewall.'
  if (status === 404 || status === 410) return 'There is nothing at this address. Check the path.'
  if (status === 429) return 'Your server asked us to slow down. We try again later.'
  if (status < 500) return 'Your server did not accept what we sent. Its answer is below.'
  return 'Your server broke while handling it. Its own log says more.'
}

export interface WebhooksProps {
  hooks: Webhook[]
  /** Sends an example event and returns what happened. Add it to `attempts` as well. */
  onTest: (id: string, event: string) => Promise<HookAttempt>
  /** Sends the same event again. */
  onResend: (id: string, attempt: string) => Promise<unknown>
  onToggle: (id: string, on: boolean) => void
  /** The button that adds an address. */
  add?: ReactNode
  /** Which address starts open. The first failing one unless you say so. */
  defaultOpen?: string | null
  title?: string
  loading?: boolean
  className?: string
}

/** Addresses that hear about events, how each is doing, and the last things sent to it. */
export function Webhooks({
  hooks,
  onTest,
  onResend,
  onToggle,
  add,
  defaultOpen = hooks.find((h) => hookHealth(h).state === 'failing')?.id,
  title = 'Webhooks',
  loading,
  className,
}: WebhooksProps) {
  return (
    <section
      data-slot="webhooks"
      aria-label={title}
      aria-busy={loading || undefined}
      className={cn('@container w-full min-w-0', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <h2 className="font-semibold text-lg">{title}</h2>
        {hooks.length > 0 && add}
      </div>
      {loading ? (
        <div className="grid gap-4 border-y py-4">
          <Skeleton shape="text" className="max-w-96" />
          <Skeleton shape="text" className="max-w-72" />
        </div>
      ) : hooks.length === 0 ? (
        <Empty className="border-y">
          <EmptyMedia>
            <WebhooksLogoIcon />
          </EmptyMedia>
          <EmptyTitle>No address yet</EmptyTitle>
          <EmptyDescription>
            Add an address on your server and we send it a message whenever something happens here.
          </EmptyDescription>
          {add && <EmptyActions>{add}</EmptyActions>}
        </Empty>
      ) : (
        <ul className="divide-y divide-border border-y">
          {hooks.map((hook) => (
            <Hook
              key={hook.id}
              hook={hook}
              defaultOpen={hook.id === defaultOpen}
              onTest={onTest}
              onResend={onResend}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

const HEALTH = {
  fine: { Icon: CheckCircleIcon, ink: 'text-success-text' },
  failing: { Icon: WarningCircleIcon, ink: 'text-destructive-text' },
  new: { Icon: WebhooksLogoIcon, ink: 'text-muted-foreground' },
  off: { Icon: PauseCircleIcon, ink: 'text-muted-foreground' },
}

function Hook({
  hook,
  defaultOpen,
  onTest,
  onResend,
  onToggle,
}: Pick<WebhooksProps, 'onTest' | 'onResend' | 'onToggle'> & { hook: Webhook; defaultOpen: boolean }) {
  const [event, setEvent] = useState(hook.events[0] ?? '')
  const [testing, setTesting] = useState(false)
  const [tested, setTested] = useState<HookAttempt>()
  const [lost, setLost] = useState(false)
  const { state, failed } = hookHealth(hook)
  const { Icon, ink } = HEALTH[state]
  const words = {
    fine: `Working, last sent ${hook.attempts[0]?.at.toLowerCase()}`,
    failing: failed === 1 ? 'The last message did not arrive' : `The last ${failed} messages did not arrive`,
    new: 'Nothing sent yet',
    off: 'Switched off',
  }[state]

  return (
    <li>
      <Collapsible defaultOpen={defaultOpen}>
        <div className="flex items-start gap-3 py-3.5 text-sm">
          <Icon aria-hidden weight="fill" className={cn('mt-0.5 size-4.5 shrink-0', ink)} />
          <CollapsibleTrigger className="group grid min-w-0 flex-1 cursor-pointer gap-0.5 rounded-sm text-left">
            <span className="flex min-w-0 items-start gap-1.5">
              <span className="wrap-anywhere min-w-0 font-medium">{hook.url}</span>
              <CaretDownIcon
                aria-hidden
                weight="bold"
                className="mt-1 size-3 shrink-0 text-muted-foreground transition-[rotate] duration-base ease-out group-data-panel-open:rotate-180 motion-reduce:transition-none"
              />
            </span>
            <span className={cn(state === 'failing' ? ink : 'text-muted-foreground')}>{words}</span>
          </CollapsibleTrigger>
          <Switch
            className="mt-0.5"
            checked={hook.on}
            onCheckedChange={(on) => onToggle(hook.id, on)}
            aria-label={`Send to ${hook.url}`}
          />
        </div>
        <CollapsibleContent className="grid gap-5 pb-6 @lg:pl-7.5">
          <form
            className="grid gap-3"
            onSubmit={async (submit) => {
              submit.preventDefault()
              if (testing) return
              setTesting(true)
              setLost(false)
              setTested(undefined)
              try {
                setTested(await onTest(hook.id, event))
              } catch {
                setLost(true)
              }
              setTesting(false)
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Select
                items={hook.events.map((e) => ({ value: e, label: e }))}
                value={event}
                onValueChange={(next) => setEvent(next as string)}
              >
                <SelectTrigger aria-label="Event to try" className="w-full font-mono @md:w-60" />
                <SelectContent>
                  {hook.events.map((e) => (
                    <SelectItem key={e} value={e}>
                      <span className="font-mono">{e}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="submit"
                variant="outline"
                loading={testing}
                disabled={!hook.on}
                className="w-full @md:w-auto"
              >
                Send a test
              </Button>
            </div>
            {tested && (
              <Alert role="status" variant={arrived(tested) ? 'success' : 'destructive'}>
                {arrived(tested)
                  ? `The test arrived. Your server answered ${tested.status}${tested.took ? ` in ${tested.took} ms` : ''}.`
                  : `The test did not arrive. ${explainStatus(tested.status)}`}
              </Alert>
            )}
            {lost && (
              <Alert role="alert" variant="destructive">
                The test was not sent. Check your own connection and try again.
              </Alert>
            )}
          </form>

          <div>
            <h3 className="pb-2 font-semibold text-sm">Recent attempts</h3>
            {hook.attempts.length === 0 ? (
              <p className="border-y py-3 text-muted-foreground text-sm">
                Nothing has been sent here. Send a test to see whether the address works.
              </p>
            ) : (
              <ul className="divide-y divide-border border-y">
                {hook.attempts.map((attempt) => (
                  <Attempt
                    key={attempt.id}
                    attempt={attempt}
                    onResend={() => onResend(hook.id, attempt.id)}
                  />
                ))}
              </ul>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

function Attempt({ attempt, onResend }: { attempt: HookAttempt; onResend: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false)
  const ok = arrived(attempt)
  return (
    <li>
      <Collapsible>
        <CollapsibleTrigger className="group/attempt grid w-full cursor-pointer grid-cols-[3.75rem_minmax(0,1fr)_0.75rem] items-baseline gap-x-3 rounded-sm py-2.5 text-left text-sm @lg:grid-cols-[3.75rem_minmax(0,1fr)_auto_0.75rem]">
          <span
            className={cn('font-medium tabular-nums', ok ? 'text-success-text' : 'text-destructive-text')}
          >
            {attempt.status ?? 'Silent'}
          </span>
          <span className="wrap-break-word min-w-0">
            <span className="font-mono">{attempt.event}</span>
            {attempt.test && <span className="text-muted-foreground"> (test)</span>}
          </span>
          <span className="col-start-2 text-muted-foreground tabular-nums @lg:col-start-3">
            {attempt.at}
            {attempt.retry && !ok && `, again ${attempt.retry}`}
          </span>
          <CaretDownIcon
            aria-hidden
            weight="bold"
            className="col-start-3 row-start-1 size-3 self-center text-muted-foreground transition-[rotate] duration-base ease-out group-hover/attempt:text-foreground group-data-panel-open/attempt:rotate-180 motion-reduce:transition-none @lg:col-start-4"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-3 pt-1 pb-4 text-sm">
          <p className="max-w-[60ch]">{explainStatus(attempt.status)}</p>
          {attempt.body && <CodeBlock filename="What we sent" code={attempt.body} />}
          {attempt.answer && <CodeBlock filename="What came back" code={attempt.answer} />}
          <Button
            variant="outline"
            size="sm"
            className="justify-self-start"
            loading={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onResend()
              } finally {
                setBusy(false)
              }
            }}
          >
            Send it again
          </Button>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}
