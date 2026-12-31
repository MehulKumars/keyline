'use client'

import {
  BellIcon,
  ClockCountdownIcon,
  GearIcon,
  ListChecksIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  QuestionIcon,
  TimerIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react'
import { type KeyboardEvent, useState } from 'react'
import { AppShell } from '@/components/blocks/app-shell'
import { FilterBar, type FilterValue, filterRows, type SavedView } from '@/components/blocks/filter-bar'
import { Overview } from '@/components/blocks/overview'
import { PageHeader } from '@/components/blocks/page-header'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge, type BadgeProps } from '@/components/ui/badge'
import { BarChart } from '@/components/ui/bar-chart'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Toaster, toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { unwired } from '@/lib/unwired'

type State = 'ok' | 'late' | 'failed' | 'slow' | 'paused' | 'running'

export interface WatchedJob {
  id: string
  name: string
  server: string
  /** In words, for people. */
  schedule: string
  cron: string
  state: State
  last: string
  next: string
  /** Seconds each run took, oldest first. 0 is a run that never came, a negative number one that failed. */
  runs: number[]
  log: string
  /** Why the last run failed, in one line. */
  why?: string
}

/** Everything the page shows. Replace this object, the layout stays. */
export const dashboardContent = {
  product: 'Tickover',
  team: 'Lanternfish shop',
  person: 'Noor Haddad',
  jobs: [
    {
      id: 'backup',
      name: 'Database backup',
      server: 'vault-1',
      schedule: 'Every night at 02:00',
      cron: '0 2 * * *',
      state: 'late',
      last: 'Yesterday, 02:00',
      next: 'Overdue by 6 h',
      runs: [212, 208, 215, 220, 211, 219, 224, 218, 226, 231, 228, 235, 240, 238, 0],
      log: '02:00:00 start pg_dump orders\n02:03:58 wrote orders.dump, 4.1 GB\n02:03:59 done in 3 min 59 s\n\nNothing received since.',
    },
    {
      id: 'mail',
      name: 'Invoice emails',
      server: 'worker-2',
      schedule: 'Weekdays at 07:30',
      cron: '30 7 * * 1-5',
      state: 'failed',
      last: 'Today, 07:30',
      next: 'Tomorrow, 07:30',
      runs: [38, 41, 36, 39, 44, 40, 37, 42, 39, 45, 41, 38, 43, -12, -11],
      log: '07:30:00 start, 64 invoices waiting\n07:30:11 smtp: 421 too many connections\n07:30:11 stopped, 0 of 64 sent\nexit 1',
      why: 'smtp: 421 too many connections',
    },
    {
      id: 'thumbs',
      name: 'Photo thumbnails',
      server: 'worker-1',
      schedule: 'Every 15 minutes',
      cron: '*/15 * * * *',
      state: 'slow',
      last: '4 minutes ago',
      next: 'In 11 minutes',
      runs: [52, 49, 61, 55, 58, 64, 71, 80, 96, 118, 140, 171, 205, 236, 284],
      log: '08:15:00 start, 1,840 photos waiting\n08:19:44 done in 4 min 44 s\nUsually 1 min.',
    },
    {
      id: 'rates',
      name: 'Exchange rates',
      server: 'worker-2',
      schedule: 'Every hour',
      cron: '0 * * * *',
      state: 'ok',
      last: '19 minutes ago',
      next: 'In 41 minutes',
      runs: [3, 3, 4, 3, 3, 5, 3, 3, 4, 3, 3, 3, 4, 3, 3],
      log: '08:00:00 start\n08:00:03 32 rates stored\n08:00:03 done in 3 s',
    },
    {
      id: 'search',
      name: 'Rebuild search',
      server: 'worker-1',
      schedule: 'Every night at 03:15',
      cron: '15 3 * * *',
      state: 'ok',
      last: 'Today, 03:15',
      next: 'Tomorrow, 03:15',
      runs: [410, 402, 415, 398, 420, 405, -90, 411, 409, 416, 403, 408, 412, 407, 414],
      log: '03:15:00 start\n03:21:54 118,204 documents\n03:21:54 done in 6 min 54 s',
    },
    {
      id: 'stock',
      name: 'Stock from the warehouse',
      server: 'worker-2',
      schedule: 'Every 5 minutes',
      cron: '*/5 * * * *',
      state: 'ok',
      last: '1 minute ago',
      next: 'In 4 minutes',
      runs: [8, 9, 8, 7, 8, 9, 10, 8, 8, 9, 8, 7, 9, 8, 8],
      log: '08:18:00 start\n08:18:08 214 lines changed\n08:18:08 done in 8 s',
    },
    {
      id: 'certs',
      name: 'Renew certificates',
      server: 'vault-1',
      schedule: 'Mondays at 05:00',
      cron: '0 5 * * 1',
      state: 'ok',
      last: 'Monday, 05:00',
      next: 'Monday, 05:00',
      runs: [14, 12, 15, 13, 14, 12, 13, 16, 14, 13, 12, 15, 14, 13, 14],
      log: '05:00:00 start\n05:00:14 0 of 9 needed renewing\n05:00:14 done in 14 s',
    },
    {
      id: 'report',
      name: 'Weekly sales report',
      server: 'worker-1',
      schedule: 'Fridays at 18:00',
      cron: '0 18 * * 5',
      state: 'paused',
      last: '12 December',
      next: 'Paused',
      runs: [88, 91, 87, 90, 92, 89, 93, 90, 88, 94, 91, 90, 89, 92, 90],
      log: 'Paused by Noor on 15 December.',
    },
  ] as WatchedJob[],
  /** Runs per hour, last 24 hours. */
  hours: [17, 13, 17, 14, 13, 13, 13, 14, 13, 13, 13, 13, 13, 13, 14, 13, 13, 13, 13, 13, 13, 13, 14, 13].map(
    (runs, i) => ({ hour: `${(i + 9) % 24}:00`, runs }),
  ),
}

const STATE: Record<State, { word: string; variant: BadgeProps['variant'] }> = {
  failed: { word: 'Failed', variant: 'destructive' },
  late: { word: 'Late', variant: 'destructive' },
  slow: { word: 'Slow', variant: 'warning' },
  running: { word: 'Running', variant: 'info' },
  ok: { word: 'On time', variant: 'success' },
  paused: { word: 'Paused', variant: 'neutral' },
}
const URGENCY = /* @__PURE__ */ Object.keys(STATE)

const took = (seconds: number) =>
  seconds < 90 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`

/** Up and down go from job to job, Enter opens the one with focus. */
function walk(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key]
  if (!step) return
  const names = [...event.currentTarget.querySelectorAll('button')]
  const next = names[names.indexOf(document.activeElement as HTMLButtonElement) + step]
  if (!next) return
  event.preventDefault()
  next.focus()
}

/** The last runs of one job: height is how long it took, red failed, an outline never came. */
function RunStrip({ runs, className }: { runs: number[]; className?: string }) {
  const longest = Math.max(...runs.map(Math.abs), 1)
  const failed = runs.filter((r) => r < 0).length
  const missed = runs.filter((r) => r === 0).length
  return (
    <span
      role="img"
      aria-label={`Last ${runs.length} runs: ${failed} failed, ${missed} missed`}
      className={cn('flex h-6 items-end gap-0.5', className)}
    >
      {runs.map((run, i) => (
        <span
          key={i}
          className={cn(
            'w-1.5 rounded-t-xs',
            run > 0 && 'bg-chart-1/70',
            run < 0 && 'bg-destructive',
            run === 0 && 'border border-destructive border-dashed',
          )}
          style={{ height: run > 0 ? `${Math.max(12, (run / longest) * 100)}%` : '100%' }}
        />
      ))}
    </span>
  )
}

const nav = [
  { id: 'jobs', label: 'Jobs', icon: <ListChecksIcon />, href: '#jobs', count: 3 },
  { id: 'runs', label: 'Runs', icon: <TimerIcon />, href: '#runs' },
  { id: 'alerts', label: 'Alerts', icon: <BellIcon />, href: '#alerts' },
]
const footerNav = [
  { id: 'help', label: 'Help', icon: <QuestionIcon />, href: '#help' },
  { id: 'settings', label: 'Settings', icon: <GearIcon />, href: '#settings' },
]
const everything: FilterValue = { query: '', filters: {}, sort: 'urgency' }

export interface DashboardPageProps {
  content?: typeof dashboardContent
  /** `error`: the list could not be loaded, what is on screen is the last known state. */
  state?: 'ready' | 'loading' | 'empty' | 'error'
  /** Id of a job whose panel is open at the start. */
  defaultOpen?: string
  onAddJob?: () => void
  className?: string
}

/** Watches scheduled jobs: what broke, how the day went, then every job with its last runs. */
export function DashboardPage({
  content = dashboardContent,
  state = 'ready',
  defaultOpen,
  onAddJob = () => toast(unwired('DashboardPage', 'onAddJob')),
  className,
}: DashboardPageProps) {
  const [jobs, setJobs] = useState(content.jobs)
  const [value, setValue] = useState(everything)
  const [views, setViews] = useState<SavedView[]>([
    { id: 'all', name: 'All jobs', value: everything },
    {
      id: 'trouble',
      name: 'In trouble',
      value: { ...everything, filters: { state: ['failed', 'late', 'slow'] } },
    },
    { id: 'paused', name: 'Paused', value: { ...everything, filters: { state: ['paused'] } } },
  ])
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null)
  const job = jobs.find((j) => j.id === open)
  const change = (id: string, part: Partial<WatchedJob>) =>
    setJobs((now) => now.map((j) => (j.id === id ? { ...j, ...part } : j)))

  // Stands in for the real thing: starts the job and reports a good run after a moment.
  function run(target: WatchedJob) {
    change(target.id, { state: 'running', last: 'Now' })
    toast(`${target.name} started`)
    setTimeout(() => {
      const usual = [...target.runs].filter((r) => r > 0).sort((a, b) => a - b)[4] ?? 10
      change(target.id, {
        state: 'ok',
        last: 'Just now',
        next: target.state === 'late' ? 'Tomorrow, 02:00' : target.next,
        runs: [...target.runs.slice(1), usual],
        log: `Started by ${content.person}\ndone in ${took(usual)}`,
      })
      toast.success(`${target.name} finished in ${took(usual)}`)
    }, 1800)
  }

  const shown = filterRows(jobs, value, {
    text: (j) => `${j.name} ${j.server} ${j.cron}`,
    field: (j, id) => (id === 'state' ? j.state : j.server),
    sort: {
      urgency: (a, b) => URGENCY.indexOf(a.state) - URGENCY.indexOf(b.state),
      name: (a, b) => a.name.localeCompare(b.name),
    },
  })
  const trouble = jobs
    .filter((j) => j.state === 'failed' || j.state === 'late' || j.state === 'slow')
    .sort((a, b) => URGENCY.indexOf(a.state) - URGENCY.indexOf(b.state))
  const say = {
    late: (j: WatchedJob) => ({ title: `${j.name} did not report`, detail: `${j.next}, on ${j.server}` }),
    failed: (j: WatchedJob) => ({
      title: (j.runs.at(-2) ?? 0) < 0 ? `${j.name} failed twice in a row` : `${j.name} failed`,
      detail: j.why,
    }),
    slow: (j: WatchedJob) => ({
      title: `${j.name} takes ${Math.round((j.runs.at(-1) ?? 0) / (j.runs[0] || 1))} times longer than ${j.runs.length} runs ago`,
      detail: `Now ${took(j.runs.at(-1) ?? 0)}`,
    }),
  }

  return (
    <AppShell
      name={content.product}
      mark={<ClockCountdownIcon weight="bold" className="size-5 text-brand-text" />}
      nav={[
        {
          items: nav.map((n) =>
            n.id === 'jobs' ? { ...n, count: state === 'ready' ? trouble.length : undefined } : n,
          ),
        },
      ]}
      footerNav={footerNav}
      current="jobs"
      crumbs={[
        { label: content.team, href: '#team' },
        { label: 'Jobs', href: '#jobs' },
      ]}
      commands={[
        {
          label: 'Jobs',
          items: jobs.map((j) => ({
            value: j.id,
            label: j.name,
            icon: <TimerIcon />,
            keywords: [j.server, j.cron],
            onSelect: () => setOpen(j.id),
          })),
        },
      ]}
      actions={<Avatar name={content.person} size="sm" />}
      className={className}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 p-4 md:p-6">
        <PageHeader
          title="Jobs"
          primary={{ label: 'Add job', icon: <PlusIcon weight="bold" />, onClick: onAddJob }}
          actions={
            state === 'empty'
              ? []
              : [
                  {
                    label: 'Pause all',
                    icon: <PauseIcon />,
                    onClick: () => {
                      setJobs(jobs.map((j): WatchedJob => ({ ...j, state: 'paused', next: 'Paused' })))
                      toast('All jobs paused', { action: { label: 'Undo', onClick: () => setJobs(jobs) } })
                    },
                  },
                ]
          }
        />

        {state === 'empty' ? (
          <Empty className="border-y py-20">
            <EmptyTitle as="h2">No job reports here yet</EmptyTitle>
            <EmptyDescription className="text-balance">
              Add this line to the end of any cron job. It appears here the first time it runs, and we write
              to you when it does not.
            </EmptyDescription>
            <EmptyActions className="w-full min-w-0 max-w-lg">
              <CodeBlock
                code="curl -fsS https://ping.example/your-key"
                filename="crontab"
                className="w-full min-w-0 text-left"
              />
            </EmptyActions>
          </Empty>
        ) : (
          <>
            {state === 'error' && (
              <Alert variant="warning" role="alert">
                <AlertTitle>This is how things were at 08:12</AlertTitle>
                <AlertDescription>
                  We cannot reach the server that collects the reports. Your jobs keep running, and missed
                  reports are added once it is back.
                </AlertDescription>
                <AlertActions>
                  <Button size="sm" variant="outline" onClick={() => location.reload()}>
                    Try again
                  </Button>
                </AlertActions>
              </Alert>
            )}
            <Overview
              loading={state === 'loading'}
              attention={trouble.map((j) => ({
                id: j.id,
                tone: j.state === 'slow' ? 'warning' : 'destructive',
                ...say[j.state as 'slow'](j),
                action: (
                  <div className="flex gap-2 max-sm:flex-row-reverse max-sm:justify-end">
                    <Button size="sm" variant="ghost" onClick={() => setOpen(j.id)}>
                      Read log
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => run(j)}>
                      Run now
                    </Button>
                  </div>
                ),
              }))}
              clear="No job needs you right now."
              lead={{
                label: 'Runs in the last 24 hours',
                value: String(content.hours.reduce((sum, h) => sum + h.runs, 0)),
                note: `${jobs.filter((j) => j.state === 'failed').length} failing now, ${jobs.filter((j) => j.state === 'late').length} late`,
                chart: (
                  <BarChart
                    label="Runs per hour"
                    height={128}
                    data={content.hours}
                    x="hour"
                    series={[{ key: 'runs', label: 'Runs' }]}
                  />
                ),
              }}
              figuresTitle="Right now"
              figures={[
                { label: 'Next run', value: '4 min', note: 'Stock from the warehouse' },
                { label: 'Running', value: String(jobs.filter((j) => j.state === 'running').length) },
                { label: 'Longest run today', value: took(414), note: 'Rebuild search' },
              ]}
            />

            <section aria-label="All jobs" className="grid gap-3">
              <FilterBar
                fields={[
                  {
                    id: 'state',
                    label: 'State',
                    options: URGENCY.map((s) => ({ value: s, label: STATE[s as State].word })),
                  },
                  {
                    id: 'server',
                    label: 'Server',
                    options: [...new Set(jobs.map((j) => j.server))].map((s) => ({ value: s, label: s })),
                  },
                ]}
                sorts={[
                  { value: 'urgency', label: 'Trouble first' },
                  { value: 'name', label: 'Name' },
                ]}
                value={value}
                onValueChange={setValue}
                views={views}
                onSaveView={(name, saved) => setViews([...views, { id: name, name, value: saved }])}
                count={state === 'loading' ? undefined : `${shown.length} of ${jobs.length}`}
                searchLabel="Search jobs"
              />
              <Table
                aria-label="Jobs"
                aria-busy={state === 'loading' || undefined}
                className="border-y"
                // The tint of a row reaches a little past the text, the lines do not.
                containerClassName="-mx-3 w-[calc(100%+1.5rem)] px-3"
              >
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-0">Job</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead className="max-lg:hidden">Schedule</TableHead>
                    <TableHead className="max-md:hidden">Last runs</TableHead>
                    <TableHead className="max-xl:hidden">Last</TableHead>
                    <TableHead className="pr-0 max-sm:hidden">Next</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody onKeyDown={walk}>
                  {state === 'loading'
                    ? Array.from({ length: 6 }, (_, i) => (
                        <TableRow key={i}>
                          {/* One bar per column, so nothing jumps when the jobs arrive. */}
                          <TableCell className="h-15 pl-0">
                            <Skeleton shape="text" className={i % 2 ? 'w-36' : 'w-28'} />
                          </TableCell>
                          <TableCell>
                            <Skeleton shape="text" className="w-16" />
                          </TableCell>
                          <TableCell className="max-lg:hidden">
                            <Skeleton shape="text" className="w-32" />
                          </TableCell>
                          <TableCell className="max-md:hidden">
                            <Skeleton className="h-6 w-28" />
                          </TableCell>
                          <TableCell className="max-xl:hidden">
                            <Skeleton shape="text" className="w-20" />
                          </TableCell>
                          <TableCell className="pr-0 max-sm:hidden">
                            <Skeleton shape="text" className="w-24" />
                          </TableCell>
                        </TableRow>
                      ))
                    : shown.map((j) => (
                        <TableRow key={j.id} className="relative [tbody>&]:hover:*:bg-transparent">
                          <TableCell className="pl-0">
                            {/* design-ok: the name opens the row, and its area covers the whole row */}
                            <button
                              type="button"
                              onClick={() => setOpen(j.id)}
                              className="grid text-left outline-none after:absolute after:-inset-x-3 after:inset-y-0 after:rounded-sm hover:after:bg-foreground/5 focus-visible:after:outline-2 focus-visible:after:outline-ring focus-visible:after:-outline-offset-2 active:after:bg-foreground/8"
                            >
                              <span className="font-medium">{j.name}</span>
                              <span className="font-mono text-muted-foreground text-xs">{j.server}</span>
                            </button>
                          </TableCell>
                          <TableCell>
                            <Badge variant={STATE[j.state].variant} dot>
                              {STATE[j.state].word}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-lg:hidden">{j.schedule}</TableCell>
                          <TableCell className="max-md:hidden">
                            <RunStrip runs={j.runs} />
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-muted-foreground max-xl:hidden">
                            {j.last}
                          </TableCell>
                          <TableCell
                            className={cn(
                              'whitespace-nowrap pr-0 text-muted-foreground max-sm:hidden',
                              j.state === 'late' && 'text-destructive-text',
                            )}
                          >
                            {j.next}
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
              {state !== 'loading' && shown.length === 0 && (
                <Empty>
                  <EmptyTitle>No job matches</EmptyTitle>
                  <EmptyActions>
                    <Button size="sm" variant="outline" onClick={() => setValue(everything)}>
                      Show all jobs
                    </Button>
                  </EmptyActions>
                </Empty>
              )}
            </section>
          </>
        )}
      </div>

      <Sheet open={Boolean(job)} onOpenChange={(on) => !on && setOpen(null)}>
        {job && (
          <SheetContent>
            <SheetHeader>
              <SheetTitle className="flex flex-wrap items-center gap-2.5">
                {job.name}
                <Badge variant={STATE[job.state].variant} dot>
                  {STATE[job.state].word}
                </Badge>
              </SheetTitle>
              <SheetDescription>{job.schedule}</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid content-start gap-6">
              <div className="grid gap-2">
                <RunStrip runs={job.runs} className="h-20 gap-1 border-b *:w-auto *:flex-1" />
                <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  {job.runs.some((r) => r <= 0) && (
                    <WarningCircleIcon aria-hidden weight="bold" className="size-3.5 text-destructive-text" />
                  )}
                  Last {job.runs.length} runs. Taller took longer, a dashed bar never came.
                </p>
              </div>
              <DescriptionList>
                <DescriptionItem term="Cron">
                  <code className="font-mono text-xs">{job.cron}</code>
                </DescriptionItem>
                <DescriptionItem term="Server">{job.server}</DescriptionItem>
                <DescriptionItem term="Last run">{job.last}</DescriptionItem>
                <DescriptionItem term="Next run">{job.next}</DescriptionItem>
              </DescriptionList>
              <CodeBlock code={job.log} filename="Last log" defaultWrap />
            </SheetBody>
            <SheetFooter>
              <Button
                variant="outline"
                onClick={() =>
                  change(
                    job.id,
                    job.state === 'paused'
                      ? { state: 'ok', next: content.jobs.find((j) => j.id === job.id)?.next ?? '' }
                      : { state: 'paused', next: 'Paused' },
                  )
                }
              >
                {job.state === 'paused' ? <PlayIcon /> : <PauseIcon />}
                {job.state === 'paused' ? 'Resume' : 'Pause'}
              </Button>
              <Button loading={job.state === 'running'} onClick={() => run(job)}>
                Run now
              </Button>
            </SheetFooter>
          </SheetContent>
        )}
      </Sheet>
      <Toaster />
    </AppShell>
  )
}
