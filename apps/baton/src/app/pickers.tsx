import { XCircleIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Picker, type PickerOption } from '@/components/ui/picker'
import {
  addLabel,
  edit,
  editNotices,
  holder,
  pass,
  read,
  relate,
  setStatus,
  toggleLabels,
  useData,
} from '../data/store'
import { clock, DAY, HOUR, longDate, shortDate, startOfDay } from '../data/time'
import type { Issue, Priority, RelationKind, StatusId } from '../data/types'
import { StatusIcon } from './bits'
import {
  cycleOptions,
  estimateOptions,
  labelOptions,
  peopleOptions,
  priorityOptions,
  projectOptions,
  statusOptions,
} from './options'
import { type Ask, anchorFor, setUi, useUi } from './ui'

const TITLE: Record<Ask, string> = {
  status: 'Change status',
  holder: 'Pass it to',
  priority: 'Change priority',
  labels: 'Change labels',
  project: 'Move to project',
  cycle: 'Move to cycle',
  estimate: 'How big is it?',
  due: 'Due date',
  parent: 'Part of which issue?',
  blocks: 'Which issue waits for this one?',
  blocked: 'Which issue does it wait for?',
  related: 'Which issue is related?',
  duplicate: 'Which issue is it a copy of?',
  snooze: 'Show it again',
}

/** The value all of them share, or null. */
function common<T>(issues: Issue[], value: (i: Issue) => T): T | null {
  const first = issues[0] && value(issues[0])
  return first !== undefined && issues.every((i) => value(i) === first) ? first : null
}

export function wakeOptions(): PickerOption[] {
  const today = startOfDay(clock.now)
  const weekday = new Date(today).getDay()
  const at = (days: number, hour = 9) => today + days * DAY + hour * HOUR
  const later = clock.now + 3 * HOUR
  const monday = (8 - weekday) % 7 || 7
  return [
    { value: String(later), label: 'In three hours' },
    { value: String(at(1)), label: 'Tomorrow morning' },
    { value: String(at(monday)), label: 'Monday morning', hint: shortDate(at(monday)) },
    { value: String(at(14)), label: 'In two weeks', hint: shortDate(at(14)) },
  ]
}

/**
 * One list for the whole app. A key, a row, a menu or the bar says what to ask and about which issues,
 * and it opens there. So a page of two hundred rows has two hundred plain buttons and not a thousand lists.
 */
export function Pickers() {
  const asking = useUi((ui) => ui.asking)
  const data = useData()
  // Kept while it closes, so the list does not go empty in front of the person.
  const what = asking?.what
  const ids = useMemo(() => asking?.ids ?? [], [asking])
  const issues = ids.flatMap((id) => data.issues[id] ?? [])
  const anchor = useMemo(
    () => (asking ? (asking.anchor ?? anchorFor(asking.what, asking.ids)) : null),
    [asking],
  )
  const close = () => setUi({ asking: null })
  if (!asking || !what) return null

  const shared = {
    open: true,
    onOpenChange: (open: boolean) => !open && close(),
    anchor,
    placeholder: ids.length > 1 && what !== 'snooze' ? `${TITLE[what]}, ${ids.length} issues` : TITLE[what],
  }
  const one = (
    items: PickerOption[],
    value: string | null,
    set: (value: string) => void,
    numbered = false,
  ) => (
    <Picker
      key={what}
      {...shared}
      items={items}
      value={value}
      numbered={numbered}
      onValueChange={(next) => {
        close()
        set(next)
      }}
    />
  )
  const teamId = common(issues, (i) => i.team) ?? undefined

  if (what === 'status')
    return one(
      statusOptions(),
      common(issues, (i) => i.status),
      (v) => setStatus(ids, v as StatusId),
      true,
    )
  if (what === 'holder')
    return one(
      peopleOptions(teamId),
      common(issues, (i) => holder(i) ?? ''),
      (v) => pass(ids, v || null),
    )
  if (what === 'priority')
    return one(
      priorityOptions(),
      common(issues, (i) => String(i.priority)),
      (v) => edit(ids, { priority: Number(v) as Priority }, 'Priority changed', true),
      true,
    )
  if (what === 'project')
    return one(
      projectOptions(),
      common(issues, (i) => i.project ?? ''),
      (v) =>
        edit(ids, { project: v || undefined, milestone: undefined }, 'Project changed', ids.length === 1),
    )
  if (what === 'cycle')
    return one(
      cycleOptions(),
      common(issues, (i) => String(i.cycle ?? '')),
      (v) => edit(ids, { cycle: v ? Number(v) : undefined }, 'Cycle changed', ids.length === 1),
    )
  if (what === 'estimate')
    return one(
      estimateOptions(),
      common(issues, (i) => String(i.estimate ?? '')),
      (v) => edit(ids, { estimate: v ? Number(v) : undefined }, 'Estimate changed', true),
    )
  if (what === 'snooze')
    return one(wakeOptions(), null, (v) =>
      editNotices(ids, { snoozed: Number(v), read: true }, 'Out of sight until then'),
    )
  if (what === 'labels') {
    const every = data.labels.map((l) => l.id)
    const on = every.filter((l) => issues.every((i) => i.labels.includes(l)))
    const mixed = every.filter((l) => !on.includes(l) && issues.some((i) => i.labels.includes(l)))
    return (
      <Picker
        key="labels"
        {...shared}
        multiple
        items={labelOptions()}
        value={on}
        mixed={mixed}
        onValueChange={(next) => toggleLabels(ids, next, mixed)}
        onCreate={(name) => toggleLabels(ids, [...on, addLabel(name)], mixed)}
      />
    )
  }
  if (what === 'due') return <DueDialog ids={ids} due={common(issues, (i) => i.due)} close={close} />

  // The rest ask for another issue.
  const id = ids[0] as string
  const others = Object.values(read().issues)
    .filter((i) => !ids.includes(i.id) && i.parent !== id)
    .sort((a, b) => b.updated - a.updated)
    .map((i) => ({
      value: i.id,
      label: i.title,
      icon: <StatusIcon status={i.status} />,
      hint: i.id,
      keywords: [i.id],
    }))
  const parent = issues[0]?.parent
  return (
    <Picker
      key={what}
      {...shared}
      className="w-104"
      items={
        what === 'parent' && parent
          ? [{ value: '', label: 'None', icon: <XCircleIcon /> }, ...others]
          : others
      }
      value={what === 'parent' ? (parent ?? null) : null}
      onValueChange={(other) => {
        close()
        if (what === 'parent')
          edit(ids, { parent: other || undefined }, other ? `Now part of ${other}` : 'Stands alone')
        else relate(id, what as RelationKind, other)
      }}
    />
  )
}

function DueDialog({
  ids,
  due,
  close,
}: {
  ids: string[]
  due: number | null | undefined
  close: () => void
}) {
  const today = startOfDay(clock.now)
  const set = (at: number | undefined) => {
    close()
    edit(ids, { due: at }, at ? `Due ${longDate(at)}` : 'No due date', ids.length === 1)
  }
  const quick = [
    ['Today', 0],
    ['Tomorrow', 1],
    ['In a week', 7],
  ] as const
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="w-fit">
        <DialogHeader>
          <DialogTitle>
            {ids.length > 1 ? `Due date of ${ids.length} issues` : `When is ${ids[0]} due?`}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-wrap gap-1.5">
          {quick.map(([name, days]) => (
            <Button key={name} variant="secondary" size="sm" onClick={() => set(today + days * DAY)}>
              {name}
            </Button>
          ))}
          <Button variant="ghost" size="sm" disabled={!due} onClick={() => set(undefined)}>
            Remove
          </Button>
        </div>
        <Calendar
          value={due ? new Date(due) : undefined}
          onValueChange={(next: Date | null | undefined) => next && set(startOfDay(next.getTime()))}
        />
      </DialogContent>
    </Dialog>
  )
}
