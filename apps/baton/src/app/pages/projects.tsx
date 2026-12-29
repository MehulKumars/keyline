import { CubeIcon, MapTrifoldIcon, PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Roadmap, type RoadmapZoom } from '@/components/blocks/roadmap'
import { NothingYetArt } from '@/components/illustrations/nothing-yet'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { InlineEdit } from '@/components/ui/inline-edit'
import { Input } from '@/components/ui/input'
import { Markdown } from '@/components/ui/markdown'
import { Picker } from '@/components/ui/picker'
import { RowList } from '@/components/ui/row-list'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useHotkeys } from '@/hooks/use-hotkeys'
import { progress } from '../../data/select'
import {
  addMilestone,
  addProject,
  editProject,
  goal,
  person,
  postUpdate,
  project,
  team,
  useData,
} from '../../data/store'
import { ago, clock, DAY, shortDate, startOfDay } from '../../data/time'
import type { Health, Project } from '../../data/types'
import { Baton, HEALTH, HealthMark, Who } from '../bits'
import { Header } from '../header'
import { IssueView } from '../issue-view'
import { peopleOptions } from '../options'
import { NotThere } from './lists'

const STATE: Record<Project['status'], string> = {
  running: 'Running',
  planned: 'Planned',
  paused: 'Paused',
  idea: 'Ideas',
  finished: 'Finished',
}

const issuesOf = (data: ReturnType<typeof useData>, id: string) =>
  Object.values(data.issues).filter((i) => i.project === id)

/** Finished share as a bar in ink. A project belongs to several people, so it has no colour. */
function Share({ value, className }: { value: number; className?: string }) {
  const percent = Math.round(value * 100)
  return (
    <span className={`flex items-center gap-2 ${className ?? ''}`}>
      <span aria-hidden className="h-1.5 w-16 overflow-hidden rounded-full bg-foreground/12">
        <span className="block h-full rounded-full bg-foreground" style={{ width: `${percent}%` }} />
      </span>
      <span className="w-9 text-right text-muted-foreground tabular-nums">{percent}%</span>
    </span>
  )
}

function NewProject() {
  const data = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [teamId, setTeamId] = useState(data.teams[0]?.id ?? '')
  useHotkeys([{ keys: 'n', label: 'New project', group: 'Projects', run: () => setOpen(true) }])
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <PlusIcon /> <span className="max-sm:sr-only">New project</span>
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>Something with an end, made of several issues.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (name.trim()) navigate(`/project/${addProject(name.trim(), teamId)}`)
          }}
        >
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Tickets at the kiosk"
            />
          </Field>
          <Field>
            <FieldLabel>Team</FieldLabel>
            <Select
              items={Object.fromEntries(data.teams.map((t) => [t.id, t.name]))}
              value={teamId}
              onValueChange={(next) => next && setTeamId(next)}
            >
              <SelectTrigger />
              <SelectContent>
                {data.teams.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              Make it
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function Projects() {
  const data = useData()
  const navigate = useNavigate()
  const [active, setActive] = useState<string | null>(null)
  return (
    <>
      <Header title="Projects" icon={<CubeIcon />}>
        <NewProject />
      </Header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <RowList
          label="Projects"
          keys="page"
          active={active}
          onActiveChange={setActive}
          rowClassName="min-h-13"
          sections={(Object.keys(STATE) as Project['status'][])
            .map((status) => ({
              id: status,
              title: STATE[status],
              items: data.projects.filter((p) => p.status === status).sort((a, b) => a.end - b.end),
            }))
            .filter((s) => s.items.length)}
          getKey={(p) => p.id}
          getLabel={(p) => p.name}
          onOpen={(p) => navigate(`/project/${p.id}`)}
          renderRow={(p) => (
            <>
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{p.name}</span>
                <span className="truncate text-muted-foreground">{p.summary}</span>
              </span>
              <span className="w-28 max-lg:hidden">
                {p.status === 'running' ? <HealthMark health={p.updates[0]?.health} /> : null}
              </span>
              <Share value={progress(issuesOf(data, p.id)).share} className="max-md:hidden" />
              <span className="w-24 text-right text-muted-foreground tabular-nums max-sm:hidden">
                {shortDate(p.end)}
              </span>
              <Who
                who={p.lead}
                you={data.me}
                className="w-20 max-sm:w-auto max-sm:[&>span:last-child]:sr-only"
              />
            </>
          )}
        />
      </div>
    </>
  )
}

/** What the projects are for, and when each of them happens. */
export function RoadmapPage() {
  const data = useData()
  const navigate = useNavigate()
  const [zoom, setZoom] = useState<RoadmapZoom>('quarter')
  const open = data.projects.filter((p) => p.status !== 'finished')
  const groups = [
    ...data.goals.map((g) => ({ id: g.id, title: g.name, rows: open.filter((p) => p.goal === g.id) })),
    { id: 'none', title: 'On their own', rows: open.filter((p) => !goal(p.goal)) },
  ].filter((g) => g.rows.length)
  return (
    <>
      <Header title="Roadmap" icon={<MapTrifoldIcon />}>
        <ToggleGroup
          variant="segmented"
          aria-label="Scale"
          value={[zoom]}
          onValueChange={([next]) => next && setZoom(next as RoadmapZoom)}
        >
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
          <ToggleGroupItem value="quarter">Quarter</ToggleGroupItem>
          <ToggleGroupItem value="year">Year</ToggleGroupItem>
        </ToggleGroup>
      </Header>
      <Roadmap
        label="Projects over time"
        heading="h2"
        className="min-h-0 flex-1"
        zoom={zoom}
        locale="en-GB"
        today={new Date(clock.now)}
        onOpen={(row) => navigate(`/project/${row.id}`)}
        onChange={(id, { start, end }) =>
          editProject(
            id,
            { start: start.getTime(), end: end.getTime() },
            `${project(id)?.name}, ${shortDate(start.getTime())} to ${shortDate(end.getTime())}`,
          )
        }
        renderSide={(row) => {
          const p = project(row.id)
          return <Baton who={p?.lead} className="h-4" />
        }}
        sections={groups.map((g) => ({
          id: g.id,
          title: g.title,
          rows: g.rows
            .sort((a, b) => a.start - b.start)
            .map((p) => ({
              id: p.id,
              name: p.name,
              start: new Date(p.start),
              end: new Date(p.end),
              progress: progress(issuesOf(data, p.id)).share,
              marks: p.milestones.map((m) => ({
                id: m.id,
                name: m.name,
                at: new Date(m.at),
                done: m.at < clock.now,
              })),
              color: person(p.lead)?.color,
            })),
        }))}
      />
    </>
  )
}

function Updates({ project: p }: { project: Project }) {
  const data = useData()
  const [text, setText] = useState('')
  const [health, setHealth] = useState<Health>(p.updates[0]?.health ?? 'good')
  return (
    <section aria-label="Updates" className="grid gap-4">
      <form
        className="grid gap-3 rounded-lg border p-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          postUpdate(p.id, health, text.trim())
          setText('')
        }}
      >
        <Textarea
          aria-label="Update"
          placeholder="Where does it stand, and what changed since the last time?"
          rows={2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="border-0 px-1 py-0 shadow-none focus-visible:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ToggleGroup
            variant="segmented"
            aria-label="How is it going?"
            value={[health]}
            onValueChange={([next]) => next && setHealth(next as Health)}
          >
            {(Object.keys(HEALTH) as Health[]).map((h) => (
              <ToggleGroupItem key={h} value={h}>
                {HEALTH[h]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button type="submit" size="sm" disabled={!text.trim()}>
            Post update
          </Button>
        </div>
      </form>
      {p.updates.map((u) => (
        <article key={u.id} className="border-t pt-4 text-sm">
          <header className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-1.5">
            <HealthMark health={u.health} className="font-medium" />
            <Who who={u.who} you={data.me} />
            <span className="text-muted-foreground">{ago(u.at)}</span>
          </header>
          <Markdown size="sm" source={u.body} />
        </article>
      ))}
    </section>
  )
}

function Overview({ project: p }: { project: Project }) {
  const data = useData()
  const [adding, setAdding] = useState('')
  const items = issuesOf(data, p.id)
  const sum = progress(items)
  const hands = data.people
    .map((q) => ({ ...q, count: items.filter((i) => i.holds.some((h) => h.who === q.id)).length }))
    .filter((q) => q.count)
    .sort((a, b) => b.count - a.count)
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-6 sm:px-6 lg:flex lg:gap-12 lg:px-10 lg:py-9">
        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-7">
          <div>
            <InlineEdit
              label="Name"
              value={p.name}
              onValueChange={(name) => editProject(p.id, { name })}
              className="font-semibold text-2xl leading-tight tracking-tight"
            />
            <InlineEdit
              allowEmpty
              label="Summary"
              placeholder="In one sentence: what is different when it is done?"
              value={p.summary}
              onValueChange={(summary) => editProject(p.id, { summary })}
              className="mt-1.5 text-base text-muted-foreground"
            />
          </div>
          <Updates project={p} />
          {p.body && (
            <section aria-label="About" className="border-t pt-6">
              <Markdown size="sm" source={p.body} />
            </section>
          )}
        </div>
        <aside aria-label="Facts" className="grid min-w-0 content-start gap-6 text-sm lg:w-72 lg:shrink-0">
          <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-y-2 [&_dt]:text-muted-foreground">
            <dt>State</dt>
            <dd>
              <Select
                items={STATE}
                value={p.status}
                onValueChange={(next) =>
                  next && editProject(p.id, { status: next as Project['status'] }, 'State changed')
                }
              >
                <SelectTrigger aria-label="State" className="h-control-sm w-36" />
                <SelectContent>
                  {(Object.keys(STATE) as Project['status'][]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATE[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </dd>
            <dt>Lead</dt>
            <dd>
              <Picker
                items={peopleOptions(undefined, false)}
                value={p.lead}
                onValueChange={(lead) => editProject(p.id, { lead })}
                placeholder="Who leads it?"
                trigger={
                  <Button variant="ghost" size="sm" className="-ml-2.5 font-normal">
                    <Who who={p.lead} />
                  </Button>
                }
              />
            </dd>
            <dt>Teams</dt>
            <dd>{p.teams.map((id) => team(id)?.name).join(', ')}</dd>
            <dt>Dates</dt>
            <dd className="tabular-nums">
              {shortDate(p.start)} to {shortDate(p.end)}
            </dd>
            {goal(p.goal) && (
              <>
                <dt>For</dt>
                <dd>{goal(p.goal)?.name}</dd>
              </>
            )}
            <dt>Finished</dt>
            <dd>
              <Share value={sum.share} />
            </dd>
          </dl>
          <section aria-label="Milestones" className="border-t pt-4">
            <h2 className="pb-2 font-medium">Milestones</h2>
            <ol className="grid gap-3">
              {p.milestones.map((m) => {
                const part = progress(items.filter((i) => i.milestone === m.id))
                return (
                  <li key={m.id} className="grid gap-1">
                    <span className="flex justify-between gap-3">
                      <span className="truncate">{m.name}</span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">{shortDate(m.at)}</span>
                    </span>
                    <Share value={part.share} className="[&>span:first-child]:w-full" />
                  </li>
                )
              })}
            </ol>
            <form
              className="flex gap-2 pt-3"
              onSubmit={(event) => {
                event.preventDefault()
                if (!adding.trim()) return
                const last = p.milestones.at(-1)?.at ?? startOfDay(clock.now)
                addMilestone(p.id, adding.trim(), Math.min(p.end, last + 14 * DAY))
                setAdding('')
              }}
            >
              <Input
                aria-label="New milestone"
                placeholder="Add a milestone"
                value={adding}
                onChange={(event) => setAdding(event.target.value)}
                className="h-control-sm"
              />
              <Button type="submit" size="sm" variant="secondary" disabled={!adding.trim()}>
                Add
              </Button>
            </form>
          </section>
          {hands.length > 0 && (
            <section aria-label="People" className="border-t pt-4">
              <h2 className="pb-2 font-medium">Hands it went through</h2>
              <ul className="grid gap-1.5">
                {hands.map((q) => (
                  <li key={q.id} className="flex items-center justify-between">
                    <Who who={q.id} you={data.me} />
                    <span className="text-muted-foreground tabular-nums">
                      {q.count} {q.count === 1 ? 'issue' : 'issues'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}

export function ProjectPage() {
  const { id = '', tab = 'overview' } = useParams()
  const data = useData()
  const p = data.projects.find((x) => x.id === id)
  if (!p) return <NotThere what="project" />
  const path = `/project/${p.id}`
  const items = issuesOf(data, p.id)
  const header = {
    title: p.name,
    icon: <CubeIcon />,
    keep: { path, label: p.name },
    tabs: [
      { label: 'Overview', href: path, active: tab !== 'issues' },
      { label: 'Issues', href: `${path}/issues`, active: tab === 'issues', count: items.length },
    ],
  }
  if (tab === 'issues')
    return (
      <IssueView
        key={path}
        path={`${path}/issues`}
        header={header}
        items={items}
        base={{ closed: 'all', shown: ['id', 'trail', 'labels', 'due', 'pull'] }}
        start={{ project: p.id, team: p.teams[0] }}
        empty={
          <Empty className="my-auto">
            <EmptyMedia>
              <NothingYetArt />
            </EmptyMedia>
            <EmptyTitle>No issues yet</EmptyTitle>
            <EmptyDescription>
              Write the first one with C. It belongs to {p.name} from the start.
            </EmptyDescription>
          </Empty>
        }
      />
    )
  return (
    <>
      <Header {...header} />
      <Overview key={p.id} project={p} />
    </>
  )
}
