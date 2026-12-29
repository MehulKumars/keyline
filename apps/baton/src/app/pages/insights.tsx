import { ChartBarIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { BarChart } from '@/components/ui/bar-chart'
import { ScatterChart } from '@/components/ui/scatter-chart'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AppLink } from '@/lib/app-link'
import { stretches } from '../../data/select'
import { firstName, holder, isOpen, useData } from '../../data/store'
import { clock, DAY, spanWords } from '../../data/time'
import type { Holder, Issue } from '../../data/types'
import { Baton, StatusIcon, Trail } from '../bits'
import { Header } from '../header'

const middle = (list: number[]) => {
  const sorted = [...list].sort((a, b) => a - b)
  const half = Math.floor(sorted.length / 2)
  return sorted.length
    ? sorted.length % 2
      ? (sorted[half] as number)
      : ((sorted[half - 1] as number) + (sorted[half] as number)) / 2
    : 0
}
const days = (ms: number) => Math.round((ms / DAY) * 10) / 10

function Figure({
  question,
  answer,
  children,
}: {
  question: string
  answer: string
  children: React.ReactNode
}) {
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] content-start gap-4 border-t pt-5">
      <div>
        <h2 className="font-semibold">{question}</h2>
        <p className="max-w-prose text-muted-foreground text-sm">{answer}</p>
      </div>
      {children}
    </section>
  )
}

/** Four questions a team really asks. Each one is answered in a sentence first and drawn after that. */
export function Insights() {
  const data = useData()
  const [teamId, setTeamId] = useState('all')
  const all = Object.values(data.issues).filter(
    (i) => i.status !== 'triage' && (teamId === 'all' || i.team === teamId),
  )
  const open = all.filter((i) => isOpen(i) && i.status !== 'backlog')
  const done = all.filter((i) => i.status === 'done' && i.closed)

  // Where work lies: all time in hands, by person, over what is open or was finished in the last month.
  const lately = all.filter((i) => isOpen(i) || (i.closed ?? 0) > clock.now - 30 * DAY)
  const time = new Map<Holder, number[]>()
  for (const i of lately)
    for (const s of stretches(i))
      if (i.status !== 'backlog') time.set(s.who, [...(time.get(s.who) ?? []), s.length])
  const waits = [...time]
    .map(([who, list]) => ({ who, typical: middle(list), count: list.length }))
    .sort((a, b) => b.typical - a.typical)
  const longest = Math.max(1, ...waits.map((w) => w.typical))
  const slow = waits.find((w) => w.who)

  const passes = done.map((i) => i.holds.filter((h) => h.who).length - 1)
  const lead = (i: Issue) => (i.closed ?? clock.now) - i.created
  const quick = middle(done.filter((i) => i.holds.filter((h) => h.who).length <= 1).map(lead))
  const handed = middle(done.filter((i) => i.holds.filter((h) => h.who).length > 1).map(lead))

  const weeks = Array.from({ length: 6 }, (_, n) => {
    const end = clock.now - (5 - n) * 7 * DAY
    const within = (at?: number) => at !== undefined && at <= end && at > end - 7 * DAY
    return {
      week:
        n === 5 ? 'This week' : new Date(end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      came: all.filter((i) => within(i.created)).length,
      went: all.filter((i) => within(i.closed)).length,
    }
  })
  const came = weeks.reduce((n, w) => n + w.came, 0)
  const went = weeks.reduce((n, w) => n + w.went, 0)
  const stuck = open
    .filter((i) => holder(i))
    .sort((a, b) => (a.holds.at(-1)?.from ?? 0) - (b.holds.at(-1)?.from ?? 0))
    .slice(0, 5)

  return (
    <>
      <Header title="Insights" icon={<ChartBarIcon />}>
        <ToggleGroup
          variant="segmented"
          aria-label="Team"
          value={[teamId]}
          onValueChange={([next]) => next && setTeamId(next)}
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {data.teams.map((t) => (
            <ToggleGroupItem key={t.id} value={t.id}>
              {t.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:px-10">
          <Figure
            question="Where does work lie the longest?"
            answer={
              slow
                ? `An issue typically stays ${spanWords(slow.typical)} with ${slow.who === data.me ? 'you' : firstName(slow.who)} before it moves on. The middle of all holds in the last month.`
                : 'Nothing has been held yet.'
            }
          >
            <ul className="grid gap-2.5 text-sm">
              {waits.map((w) => (
                <li
                  key={w.who ?? 'nobody'}
                  className="grid grid-cols-[5.5rem_minmax(0,1fr)_4.5rem] items-center gap-3"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Baton who={w.who} /> {w.who === data.me ? 'You' : firstName(w.who)}
                  </span>
                  <span
                    aria-hidden
                    className={`h-3 rounded-r-full ${w.who ? 'bg-(--who)' : 'unheld'}`}
                    style={{
                      width: `${(w.typical / longest) * 100}%`,
                      ['--who' as string]: data.people.find((p) => p.id === w.who)?.color,
                    }}
                  />
                  <span className="text-right text-muted-foreground tabular-nums">
                    {spanWords(w.typical)}
                  </span>
                </li>
              ))}
            </ul>
          </Figure>
          <Figure
            question="What has been lying the longest right now?"
            answer="Open work by the time it has been with the same person. Ask, or take it over."
          >
            <ul className="divide-y divide-border/60 text-sm">
              {stuck.map((i) => (
                <li key={i.id} className="flex min-h-control-lg items-center gap-2.5">
                  <StatusIcon status={i.status} />
                  <AppLink
                    href={`/issue/${i.id}`}
                    className="min-w-0 flex-1 truncate underline-offset-4 hover:underline pointer-coarse:py-2"
                  >
                    {i.title}
                  </AppLink>
                  <Trail issue={i} className="w-16 max-sm:hidden" />
                  <span className="flex w-20 items-center gap-1.5">
                    <Baton who={holder(i)} /> {holder(i) === data.me ? 'You' : firstName(holder(i))}
                  </span>
                  <span className="w-14 text-right font-medium tabular-nums">
                    {spanWords(clock.now - (i.holds.at(-1)?.from ?? 0))}
                  </span>
                </li>
              ))}
            </ul>
          </Figure>
          <Figure
            question="Does it get more or less?"
            answer={`${came} issues were written and ${went} finished or dropped in six weeks, so the pile ${came > went ? `grew by ${came - went}` : came < went ? `shrank by ${went - came}` : 'stayed the same'}.`}
          >
            <BarChart
              label="Issues written and closed by week"
              height={220}
              data={weeks}
              x="week"
              series={[
                { key: 'came', label: 'Written' },
                { key: 'went', label: 'Closed' },
              ]}
            />
          </Figure>
          <Figure
            question="Do hand-offs make it slower?"
            answer={
              done.length
                ? `Finished by one person: ${spanWords(quick)} in the middle. Passed on at least once: ${spanWords(handed)}. ${passes.filter((n) => n > 0).length} of ${done.length} were passed on.`
                : 'Nothing has been finished yet.'
            }
          >
            <ScatterChart
              label="Days until finished, by number of people"
              height={220}
              xLabel="People who had it"
              yLabel="Days"
              formatX={(n) => (Number.isInteger(n) ? String(n) : '')}
              points={done.map((i) => ({
                name: i.id,
                x: i.holds.filter((h) => h.who).length,
                y: days(lead(i)),
              }))}
            />
          </Figure>
        </div>
      </div>
    </>
  )
}
