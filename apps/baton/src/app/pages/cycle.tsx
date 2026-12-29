import { CaretLeftIcon, CaretRightIcon, RepeatIcon } from '@phosphor-icons/react'
import { useNavigate, useParams } from 'react-router'
import { BurnUpChart } from '@/components/ui/burn-up-chart'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { burn, progress } from '../../data/select'
import { CYCLE_NOW, cycleDates, firstName, holder, isOpen, team, useData } from '../../data/store'
import { clock, DAY, shortDate } from '../../data/time'
import { Baton } from '../bits'
import { IssueView } from '../issue-view'
import { NotThere } from './lists'

const points = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`

/** Two weeks of a team: whether it will be done, who carries how much, and the issues themselves. */
export function Cycle() {
  const { team: key, number } = useParams()
  const data = useData()
  const navigate = useNavigate()
  const t = team(key)
  const n = Number(number ?? CYCLE_NOW)
  if (!t || !Number.isInteger(n)) return <NotThere what="cycle" />
  const of = (cycle: number) => Object.values(data.issues).filter((i) => i.team === t.id && i.cycle === cycle)
  const items = of(n)
  const { start, end } = cycleDates(n, t.cycleDays)
  const p = progress(items)
  const days = burn(items, start, end)
  const isNow = n === CYCLE_NOW
  // What the team finished in the cycle before is the best guess for this one.
  const before = progress(of(n - 1)).done
  const left = Math.max(0, Math.ceil((end + DAY - clock.now) / DAY))
  const people = t.members
    .map((id) => {
      const own = items.filter((i) => holder(i) === id)
      const sum = progress(own)
      return { id, total: sum.total, done: sum.done, open: own.filter(isOpen).length }
    })
    .filter((x) => x.total)
    .sort((a, b) => b.total - a.total)
  const most = Math.max(1, ...people.map((x) => x.total))
  const verdict = !p.total
    ? 'Nothing is planned for it yet.'
    : n < CYCLE_NOW
      ? `${points(p.done)} of ${p.total} were finished.`
      : !isNow
        ? `${points(p.total)} are planned. ${before ? `The team finished ${before} in the one before.` : ''}`
        : (() => {
            const gone = (clock.now - start) / (end + DAY - start)
            const pace = p.done / Math.max(0.05, gone)
            return pace >= p.total * 0.95
              ? `At this pace all ${points(p.total)} will be done in time.`
              : `At this pace about ${Math.round(pace)} of ${points(p.total)} will be done in time.`
          })()

  const go = (to: number) => navigate(`/team/${t.id}/cycle/${to}`)
  return (
    <IssueView
      key={`${t.id}${n}`}
      path={`/team/${t.id}/cycle/${n}`}
      teamId={t.id}
      items={items}
      base={{ closed: 'all', shown: ['id', 'trail', 'labels', 'estimate', 'due', 'pull'] }}
      start={{ team: t.id, cycle: n }}
      header={{
        title: `${t.name}, cycle ${n}`,
        icon: <RepeatIcon />,
        keep: { path: `/team/${t.id}/cycle`, label: `${t.name}, cycle` },
      }}
      above={
        <section
          aria-label="How it is going"
          className="grid shrink-0 gap-x-10 gap-y-5 border-b px-4 py-5 sm:px-6 xl:grid-cols-[minmax(0,1fr)_18rem]"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3">
              <div>
                <p className="font-semibold">{verdict}</p>
                <p className="text-muted-foreground text-sm">
                  {shortDate(start)} to {shortDate(end)}
                  {isNow && `, ${left} ${left === 1 ? 'day' : 'days'} left`}
                </p>
              </div>
              <ButtonGroup label="Move between cycles">
                <Button variant="outline" size="icon-sm" aria-label="Cycle before" onClick={() => go(n - 1)}>
                  <CaretLeftIcon />
                </Button>
                <Button variant="outline" size="sm" disabled={isNow} onClick={() => go(CYCLE_NOW)}>
                  Now
                </Button>
                <Button variant="outline" size="icon-sm" aria-label="Next cycle" onClick={() => go(n + 1)}>
                  <CaretRightIcon />
                </Button>
              </ButtonGroup>
            </div>
            {p.total > 0 && n <= CYCLE_NOW && (
              <BurnUpChart
                label={`Cycle ${n} of ${t.name}`}
                height={150}
                days={days.map((d) => {
                  const date = new Date(d.day)
                  return {
                    label: date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }),
                    scope: d.scope,
                    done: d.done,
                    started: d.started,
                    off: date.getDay() === 0 || date.getDay() === 6,
                  }
                })}
              />
            )}
          </div>
          {people.length > 0 && (
            <div>
              <h2 className="pb-2 font-medium text-sm">Who carries how much</h2>
              <ul className="grid gap-2.5 text-sm">
                {people.map((x) => {
                  const color = data.people.find((q) => q.id === x.id)?.color
                  return (
                    <li key={x.id} className="grid grid-cols-[5rem_minmax(0,1fr)_3.5rem] items-center gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <Baton who={x.id} /> {x.id === data.me ? 'You' : firstName(x.id)}
                      </span>
                      <span aria-hidden className="flex h-2 gap-0.5" style={{ ['--who' as string]: color }}>
                        <span
                          className="rounded-l-full bg-(--who)"
                          style={{ width: `${(x.done / most) * 100}%` }}
                        />
                        <span
                          className="rounded-r-full bg-(--who) opacity-30"
                          style={{ width: `${((x.total - x.done) / most) * 100}%` }}
                        />
                      </span>
                      <span className="text-right text-muted-foreground tabular-nums">
                        <span className="sr-only">finished </span>
                        {x.done} of {x.total}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>
      }
    />
  )
}
