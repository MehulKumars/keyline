import {
  ArrowUUpLeftIcon,
  CaretDoubleUpIcon,
  CaretDownIcon,
  CaretUpIcon,
  GitMergeIcon,
  GitPullRequestIcon,
  MinusIcon,
  WarningIcon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'
import { stretches } from '../data/select'
import { firstName, heldFor, isOpen, person, statusName } from '../data/store'
import { clock, dueText, longDate, span, spanWords, startOfDay } from '../data/time'
import type { Health, Holder, Issue, Priority, StatusId } from '../data/types'

/** How far the box is filled, from left to right, like someone running down a lane. */
const FILL: Record<StatusId, number> = {
  triage: 0,
  backlog: 0,
  todo: 0,
  doing: 0.5,
  review: 0.78,
  done: 1,
  canceled: 0,
}

/** A status without any colour. Colour is for people. */
export function StatusIcon({ status, className }: { status: StatusId; className?: string }) {
  const closed = status === 'done' || status === 'canceled'
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn('size-4 shrink-0 text-foreground', className)}>
      <rect
        x="1.75"
        y="1.75"
        width="12.5"
        height="12.5"
        rx="3.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray={status === 'backlog' || status === 'triage' ? '2.2 2.1' : undefined}
        opacity={closed ? 0.45 : status === 'backlog' ? 0.6 : 1}
      />
      {FILL[status] > 0 && status !== 'done' && (
        <rect x="4" y="4" width={8 * FILL[status]} height="8" rx="1.25" fill="currentColor" />
      )}
      {status === 'triage' && <circle cx="8" cy="8" r="2" fill="currentColor" />}
      {status === 'done' && (
        <path
          d="m4.9 8.2 2.2 2.2 4.2-4.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          opacity="0.7"
        />
      )}
      {status === 'canceled' && (
        <path
          d="m5.6 5.6 4.8 4.8m0-4.8-4.8 4.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.6"
        />
      )}
    </svg>
  )
}

export function PriorityIcon({ priority, className }: { priority: Priority; className?: string }) {
  const style = cn('size-4 shrink-0', className)
  if (priority === 1)
    return <WarningIcon aria-hidden weight="fill" className={cn(style, 'text-foreground')} />
  if (priority === 2)
    return <CaretDoubleUpIcon aria-hidden weight="bold" className={cn(style, 'text-foreground')} />
  if (priority === 3)
    return <CaretUpIcon aria-hidden weight="bold" className={cn(style, 'text-muted-foreground')} />
  if (priority === 4)
    return <CaretDownIcon aria-hidden weight="bold" className={cn(style, 'text-muted-foreground')} />
  return <MinusIcon aria-hidden className={cn(style, 'text-muted-foreground opacity-60')} />
}

/** The mark of a person: a short bar in their colour. Nobody is an empty one. */
export function Baton({ who, className }: { who: Holder | undefined; className?: string }) {
  const color = person(who)?.color
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block h-3.5 w-1.5 shrink-0 rounded-full',
        color ? 'bg-(--who)' : 'border border-border-strong border-dashed',
        className,
      )}
      style={color ? { ['--who' as string]: color } : undefined}
    />
  )
}

/** Baton and first name, the way a person is always written here. */
export function Who({ who, you, className }: { who: Holder | undefined; you?: string; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1.5', className)}>
      <Baton who={who} />
      <span className="truncate">{who && who === you ? 'You' : who ? firstName(who) : 'Nobody'}</span>
    </span>
  )
}

/**
 * Whose hands it went through and how long each had it. Length is time, on a scale that keeps an hour
 * and a month both visible.
 */
export function Trail({ issue, className, lane = 14 }: { issue: Issue; className?: string; lane?: number }) {
  const parts = stretches(issue)
  const DAY = 86_400_000
  const weigh = (ms: number) => Math.max(0.35, Math.sqrt(ms / DAY))
  const total = parts.reduce((n, p) => n + weigh(p.length), 0)
  // A full lane is two weeks. An issue that is a day old has a short trail.
  const share = Math.min(1, total / Math.sqrt(lane) / 1.5)
  const words = parts.map((p) => `${firstName(p.who)} ${spanWords(p.length)}`).join(', then ')
  return (
    <span className={cn('flex h-2 w-24 items-stretch', className)}>
      <span className="sr-only">Held by {words}.</span>
      <span aria-hidden className="flex h-full gap-0.5" style={{ width: `${Math.max(12, share * 100)}%` }}>
        {parts.map((p, i) => {
          const color = person(p.who)?.color
          return (
            <span
              key={i}
              title={`${firstName(p.who)}, ${spanWords(p.length)}`}
              className={cn(
                'min-w-1 rounded-xs last:rounded-r-full first:rounded-l-full',
                color ? 'bg-(--who)' : 'unheld',
                !p.now && color && 'opacity-45',
              )}
              style={{ flexGrow: weigh(p.length), flexBasis: 0, ['--who' as string]: color }}
            />
          )
        })}
      </span>
    </span>
  )
}

export const isLate = (issue: Issue) => !!issue.due && isOpen(issue) && issue.due < startOfDay(clock.now)

export function Due({ issue, className }: { issue: Issue; className?: string }) {
  if (!issue.due) return null
  const late = isLate(issue)
  const today = issue.due === startOfDay(clock.now)
  return (
    <span
      title={`Due ${longDate(issue.due)}`}
      className={cn(
        'whitespace-nowrap text-muted-foreground tabular-nums',
        isOpen(issue) && (late || today) && 'font-medium text-foreground',
        late && 'underline decoration-2 underline-offset-4',
        className,
      )}
    >
      {late && <span className="sr-only">Late: </span>}
      {dueText(issue.due)}
    </span>
  )
}

/** How long the one who has it has had it. Bold when that is long. */
export function Held({ issue, long, className }: { issue: Issue; long: number; className?: string }) {
  const time = heldFor(issue)
  const isLong = isOpen(issue) && !!issue.holds.at(-1)?.who && time > long * 86_400_000
  return (
    <span
      title={`Held for ${spanWords(time)}`}
      className={cn(
        'text-muted-foreground tabular-nums',
        isLong && 'font-semibold text-foreground',
        className,
      )}
    >
      {span(time)}
    </span>
  )
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 max-w-40 shrink-0 items-center gap-1 truncate rounded-sm border px-1.5 text-muted-foreground text-xs [&_svg]:size-3',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function PullMark({ issue, className }: { issue: Issue; className?: string }) {
  if (!issue.pull) return null
  const merged = issue.pull.state === 'merged'
  return (
    <Tip text={`${merged ? 'Merged' : issue.pull.state === 'draft' ? 'Draft' : 'Open'}: ${issue.pull.title}`}>
      <span
        className={cn('inline-flex items-center gap-1 text-muted-foreground text-xs tabular-nums', className)}
      >
        {merged ? <GitMergeIcon className="size-3.5" /> : <GitPullRequestIcon className="size-3.5" />}
        {issue.pull.number}
      </span>
    </Tip>
  )
}

export function Tip({
  text,
  keys,
  children,
}: {
  text: ReactNode
  keys?: string
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent shortcut={keys}>{text}</TooltipContent>
    </Tooltip>
  )
}

export const HEALTH: Record<Health, string> = { good: 'On track', risk: 'At risk', late: 'Off track' }

/** Three shapes and three words. Red and green would be the only colours that do not mean a person. */
export function HealthMark({ health, className }: { health: Health | undefined; className?: string }) {
  if (!health) return <span className={cn('text-muted-foreground', className)}>No update</span>
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', className)}>
      {health === 'good' ? (
        <CaretUpIcon aria-hidden weight="bold" className="size-3.5 text-muted-foreground" />
      ) : health === 'risk' ? (
        <WarningIcon aria-hidden weight="bold" className="size-3.5" />
      ) : (
        <ArrowUUpLeftIcon aria-hidden weight="bold" className="size-3.5" />
      )}
      {HEALTH[health]}
    </span>
  )
}

export const StatusLine = ({ status }: { status: StatusId }) => (
  <span className="inline-flex items-center gap-2">
    <StatusIcon status={status} />
    {statusName(status)}
  </span>
)
