'use client'

import { ArrowClockwiseIcon, CheckCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export interface Integration {
  id: string
  name: string
  /** The mark of the service, 24px. */
  mark: ReactNode
  /** What it does for the person, in one sentence. */
  does: string
  status: 'off' | 'on' | 'attention'
  /** The account it is connected as. */
  account?: string
  /** What it did last, such as "Last sent 12 minutes ago". */
  last?: ReactNode
  /** For `attention`: what is wrong and since when. */
  problem?: ReactNode
  /** What stops working when it is disconnected, one line each. */
  stops?: string[]
  /** What stays after that, so nobody fears for their data. */
  keeps?: string
  /** Why it cannot be connected, such as the plan. Replaces the button. */
  blocked?: ReactNode
}

export interface IntegrationsProps {
  items: Integration[]
  /** Also used to connect again. Return a sentence to show it as a problem. */
  onConnect: (id: string) => Promise<string | undefined>
  onDisconnect: (id: string) => Promise<string | undefined>
  /** Opens the settings of a connected service. */
  onSettings?: (id: string) => void
  /** Shown when there is nothing to connect. */
  empty?: ReactNode
  loading?: boolean
  className?: string
}

function Disconnect({ item, onDisconnect }: { item: Integration } & Pick<IntegrationsProps, 'onDisconnect'>) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return
        setOpen(next)
        setProblem(undefined)
      }}
    >
      <AlertDialogTrigger
        render={<Button size="sm" variant="ghost" aria-label={`Disconnect ${item.name}`} />}
      >
        Disconnect
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect {item.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {item.stops?.length ? 'This stops right away:' : 'You can connect it again at any time.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {item.stops && (
          <ul className="grid list-disc gap-1.5 pl-5 text-sm marker:text-muted-foreground">
            {item.stops.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {item.keeps && <p className="text-muted-foreground text-sm">{item.keeps}</p>}
        {problem && (
          <p role="alert" className="text-destructive-text text-sm">
            {problem}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="secondary" />}>Keep it connected</AlertDialogClose>
          <Button
            variant="destructive"
            loading={busy}
            onClick={async () => {
              setBusy(true)
              const answer = await onDisconnect(item.id)
              setBusy(false)
              setProblem(answer)
              if (!answer) setOpen(false)
            }}
          >
            Disconnect
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Row({
  item,
  onConnect,
  onDisconnect,
  onSettings,
}: { item: Integration } & Pick<IntegrationsProps, 'onConnect' | 'onDisconnect' | 'onSettings'>) {
  const [busy, setBusy] = useState(false)
  const [refused, setRefused] = useState<string>()
  const connect = async () => {
    setBusy(true)
    setRefused(undefined)
    setRefused(await onConnect(item.id))
    setBusy(false)
  }
  const { status } = item
  return (
    <li className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-4 text-sm @2xl:grid-cols-[1.5rem_minmax(0,1fr)_auto]">
      <span aria-hidden className={cn('[&>*]:size-6', status === 'off' && 'text-muted-foreground')}>
        {item.mark}
      </span>
      <div className="grid min-w-0 gap-1">
        <h4 className="font-semibold">{item.name}</h4>
        <p className="max-w-[60ch] text-muted-foreground">{item.does}</p>
        {status !== 'off' && item.account && (
          <p className="flex items-start gap-1.5 pt-0.5">
            {status === 'on' && (
              <CheckCircleIcon
                aria-hidden
                weight="fill"
                className="mt-0.5 size-4 shrink-0 text-success-text"
              />
            )}
            <span className="wrap-break-word min-w-0">
              {status === 'on' ? 'Connected as' : 'Was connected as'}{' '}
              <span className="font-medium">{item.account}</span>
              {item.last && <span className="text-muted-foreground">. {item.last}</span>}
            </span>
          </p>
        )}
        {status === 'attention' && item.problem && (
          <p className="flex gap-1.5 text-warning-text">
            <WarningIcon aria-hidden weight="bold" className="mt-0.5 size-4 shrink-0" />
            <span>{item.problem}</span>
          </p>
        )}
        {refused && (
          <p role="alert" className="text-destructive-text">
            {refused}
          </p>
        )}
      </div>
      <div className="col-start-2 flex flex-wrap items-start gap-2 @2xl:col-start-3 @2xl:justify-end">
        {status === 'off' &&
          (item.blocked ? (
            <p className="max-w-[24ch] text-muted-foreground @2xl:text-right">{item.blocked}</p>
          ) : (
            <Button
              size="sm"
              variant="outline"
              loading={busy}
              aria-label={`Connect ${item.name}`}
              onClick={connect}
            >
              Connect
            </Button>
          ))}
        {status === 'on' && onSettings && (
          <Button
            size="sm"
            variant="outline"
            aria-label={`Settings for ${item.name}`}
            onClick={() => onSettings(item.id)}
          >
            Settings
          </Button>
        )}
        {status === 'attention' && (
          <Button size="sm" loading={busy} aria-label={`Connect ${item.name} again`} onClick={connect}>
            <ArrowClockwiseIcon weight="bold" /> Connect again
          </Button>
        )}
        {status !== 'off' && <Disconnect item={item} onDisconnect={onDisconnect} />}
      </div>
    </li>
  )
}

const GROUPS = [
  { status: 'attention', title: 'Needs attention' },
  { status: 'on', title: 'Connected' },
  { status: 'off', title: 'You can connect' },
] as const

/** Services that work with this one: what broke first, then what is connected, then what could be. */
export function Integrations({
  items,
  onConnect,
  onDisconnect,
  onSettings,
  empty = 'There is nothing to connect yet.',
  loading,
  className,
}: IntegrationsProps) {
  if (loading)
    return (
      <div data-slot="integrations" aria-busy className={cn('grid w-full divide-y border-y', className)}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 py-5">
            <Skeleton className="size-6 shrink-0" />
            <Skeleton shape="text" lines={2} className="max-w-96" />
          </div>
        ))}
      </div>
    )
  return (
    <div data-slot="integrations" className={cn('@container grid w-full gap-8', className)}>
      {items.length === 0 && (
        <p className="border-y py-10 text-center text-muted-foreground text-sm">{empty}</p>
      )}
      {GROUPS.map(({ status, title }) => {
        const list = items.filter((i) => i.status === status)
        if (!list.length) return null
        return (
          <section key={status} aria-label={title}>
            <h3 className="pb-2 font-semibold text-sm">
              {title} <span className="font-normal text-muted-foreground tabular-nums">{list.length}</span>
            </h3>
            <ul className="divide-y divide-border border-y">
              {list.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  onConnect={onConnect}
                  onDisconnect={onDisconnect}
                  onSettings={onSettings}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
