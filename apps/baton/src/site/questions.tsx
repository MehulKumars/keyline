import { type ReactNode, useState } from 'react'
import { Roadmap } from '@/components/blocks/roadmap'
import { BurnUpChart } from '@/components/ui/burn-up-chart'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { Baton, StatusIcon, Trail } from '../app/bits'
import { burn, progress } from '../data/select'
import { CYCLE_NOW, cycleDates, firstName, holder, isOpen, person, useData } from '../data/store'
import { clock, DAY, spanWords } from '../data/time'

/** Everything drawn here comes from the same sample work as the app, through the same parts. */
export function FourQuestions() {
  const data = useData()
  const [dates, setDates] = useState<Record<string, { start: Date; end: Date }>>({})
  const all = Object.values(data.issues)
  const open = all.filter((i) => isOpen(i) && !['backlog', 'triage'].includes(i.status))
  const loads = data.people
    .map((p) => ({ ...p, issues: open.filter((i) => holder(i) === p.id) }))
    .sort((a, b) => b.issues.length - a.issues.length)
  const most = Math.max(1, ...loads.map((p) => p.issues.length))
  const lying = open
    .filter((i) => holder(i))
    .sort((a, b) => (a.holds.at(-1)?.from ?? 0) - (b.holds.at(-1)?.from ?? 0))
    .slice(0, 6)
  const cycle = all.filter((i) => i.team === 'bok' && i.cycle === CYCLE_NOW)
  const { start, end } = cycleDates(CYCLE_NOW)
  const sum = progress(cycle)
  const running = data.projects.filter((p) => p.status !== 'finished').sort((a, b) => a.start - b.start)

  const parts: { id: string; question: string; answer: string; picture: ReactNode }[] = [
    {
      id: 'load',
      question: 'Who has too much?',
      answer:
        'Everyone’s open work side by side. Select three rows, press A, and give them to someone with room.',
      picture: (
        <ul className="grid gap-3.5 text-sm">
          {loads.map((p) => (
            <li key={p.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2rem] items-center gap-3">
              <span className="flex items-center gap-2 truncate">
                <Baton who={p.id} className="h-4" /> {firstName(p.id)}
              </span>
              <span aria-hidden className="flex h-5 gap-0.5" style={{ ['--who' as string]: p.color }}>
                {p.issues.map((i) => (
                  <span
                    key={i.id}
                    title={i.title}
                    className="rounded-xs bg-(--who) opacity-80"
                    style={{ width: `${100 / most}%` }}
                  />
                ))}
              </span>
              <span className="text-right text-muted-foreground tabular-nums">{p.issues.length}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'wait',
      question: 'Where does it lie around?',
      answer:
        'The time starts when someone takes it and starts again when they pass it on. After five days it turns bold.',
      picture: (
        <ul className="divide-y divide-border text-sm">
          {lying.map((i) => (
            <li key={i.id} className="flex min-h-12 items-center gap-3">
              <StatusIcon status={i.status} />
              <span className="min-w-0 flex-1 truncate">{i.title}</span>
              <Trail issue={i} className="w-20 max-sm:hidden" />
              <span className="flex w-20 items-center gap-2">
                <Baton who={holder(i)} className="h-4" /> {firstName(holder(i))}
              </span>
              <span className="w-16 text-right font-semibold tabular-nums">
                {spanWords(clock.now - (i.holds.at(-1)?.from ?? 0))}
              </span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'done',
      question: 'Will we be done in time?',
      answer: `Two weeks of Booking: ${sum.done} of ${sum.total} points are finished, and the dotted line is an even pace. The sentence above the chart in the app says the same without a chart.`,
      picture: (
        <BurnUpChart
          label="Two weeks of Booking"
          height={280}
          days={burn(cycle, start, end).map((d) => {
            const day = new Date(d.day)
            return {
              label: day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }),
              scope: d.scope,
              done: d.done,
              started: d.started,
              off: day.getDay() % 6 === 0,
            }
          })}
        />
      ),
    },
    {
      id: 'next',
      question: 'What comes at the same time?',
      answer:
        'Projects over the months, in the colour of whoever leads them. Drag one, or focus it and use the arrow keys.',
      picture: (
        <Roadmap
          label="Projects of a sample team"
          className="-mx-5 -my-5 sm:-mx-8 sm:-my-8 sm:[--side:13rem]"
          locale="en-GB"
          today={new Date(clock.now)}
          onChange={(id, next) => setDates({ ...dates, [id]: next })}
          sections={[
            {
              id: 'all',
              rows: running.map((p) => ({
                id: p.id,
                name: p.name,
                start: dates[p.id]?.start ?? new Date(p.start),
                end: dates[p.id]?.end ?? new Date(p.end),
                progress: progress(all.filter((i) => i.project === p.id)).share,
                color: person(p.lead)?.color,
                marks: p.milestones.map((m) => ({
                  id: m.id,
                  name: m.name,
                  at: new Date(m.at),
                  done: m.at < clock.now,
                })),
              })),
            },
          ]}
        />
      ),
    },
  ]
  return (
    <Tabs
      defaultValue="load"
      orientation="vertical"
      className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <TabsList
        className="flex-col overflow-visible border-t shadow-none [&>[data-slot=tabs-indicator]]:hidden"
        aria-label="Questions"
      >
        {parts.map((part) => (
          <TabsTab
            key={part.id}
            value={part.id}
            className="group/q h-auto w-full items-start justify-start whitespace-normal rounded-none border-b px-0 py-5 text-left"
          >
            <span className="grid gap-2">
              <span className="type-display text-2xl group-data-active/q:text-foreground">
                {part.question}
              </span>
              <span className="hidden max-w-prose font-normal text-base text-muted-foreground group-data-active/q:block">
                {part.answer}
              </span>
            </span>
          </TabsTab>
        ))}
      </TabsList>
      {parts.map((part) => (
        <TabsPanel
          key={part.id}
          value={part.id}
          className="min-w-0 overflow-hidden rounded-xl border p-5 sm:p-8"
        >
          {part.picture}
        </TabsPanel>
      ))}
    </Tabs>
  )
}
