import { passes } from '@/components/blocks/filter-builder'
import {
  CYCLE_NOW,
  heldFor,
  holder,
  isOpen,
  PRIORITY_NAMES,
  person,
  project,
  read,
  STATUSES,
  statusName,
  team,
} from './store'
import { clock, DAY, startOfDay } from './time'
import type { Data, Display, GroupBy, Issue, Priority, Rule, StatusId } from './types'

/** The value or values of an issue for a field of the filter. */
export function readField(i: Issue, field: string): string | string[] | null {
  switch (field) {
    case 'status':
      return i.status
    case 'holder':
      return holder(i) ?? ''
    case 'had':
      return [...new Set(i.holds.flatMap((h) => h.who ?? []))]
    case 'creator':
      return i.creator
    case 'priority':
      return String(i.priority)
    case 'label':
      return i.labels
    case 'project':
      return i.project ?? ''
    case 'cycle':
      return i.cycle === undefined
        ? ''
        : i.cycle === CYCLE_NOW
          ? 'now'
          : i.cycle > CYCLE_NOW
            ? 'next'
            : 'before'
    case 'team':
      return i.team
    case 'long':
      return isOpen(i) && holder(i) && heldFor(i) > read().longHold * DAY ? 'yes' : 'no'
    case 'due': {
      if (!i.due) return ''
      const days = Math.round((i.due - startOfDay(clock.now)) / DAY)
      return days < 0 ? 'late' : days < 7 ? 'week' : 'later'
    }
    case 'blocked':
      return i.relations.some((r) => r.kind === 'blocked' && isOpen(read().issues[r.id] ?? i)) ? 'yes' : 'no'
    default:
      return null
  }
}

export interface Group {
  id: string
  title: string
  items: Issue[]
}

const byPriority = (i: Issue) => (i.priority === 0 ? 5 : i.priority)
const ORDER: Record<Display['order'], (a: Issue, b: Issue) => number> = {
  priority: (a, b) => byPriority(a) - byPriority(b) || heldFor(b) - heldFor(a),
  held: (a, b) => heldFor(b) - heldFor(a),
  updated: (a, b) => b.updated - a.updated,
  created: (a, b) => b.created - a.created,
  due: (a, b) => (a.due ?? Number.MAX_VALUE) - (b.due ?? Number.MAX_VALUE) || byPriority(a) - byPriority(b),
  manual: (a, b) => a.rank - b.rank,
}

export function pick(all: Issue[], rules: Rule[], display: Display) {
  const since = clock.now - 7 * DAY
  return all
    .filter((i) => {
      if (!isOpen(i) && display.closed === 'none') return false
      if (!isOpen(i) && display.closed === 'week' && (i.closed ?? 0) < since) return false
      if (!display.subIssues && i.parent) return false
      return passes(rules, (field) => readField(i, field))
    })
    .sort(ORDER[display.order])
}

/** Work in progress comes first: that is what someone opens the page for. */
const STATUS_ORDER: StatusId[] = ['triage', 'review', 'doing', 'todo', 'backlog', 'done', 'canceled']

function keysOf(data: Data, by: GroupBy, teamId?: string): [id: string, title: string][] {
  switch (by) {
    case 'status':
      return STATUS_ORDER.map((id) => [id, statusName(id)])
    case 'holder':
      return [
        ...data.people
          .filter((p) => !teamId || team(teamId)?.members.includes(p.id))
          .sort((a, b) => Number(b.id === data.me) - Number(a.id === data.me))
          .map((p): [string, string] => [p.id, p.name]),
        ['', 'Nobody has it'],
      ]
    case 'priority':
      return ([1, 2, 3, 4, 0] as Priority[]).map((p) => [String(p), PRIORITY_NAMES[p]])
    case 'project':
      return [...data.projects.map((p): [string, string] => [p.id, p.name]), ['', 'No project']]
    case 'label':
      return [...data.labels.map((l): [string, string] => [l.id, l.name]), ['', 'No label']]
    case 'team':
      return data.teams.map((t) => [t.id, t.name])
    case 'cycle':
      return [
        ['now', `Cycle ${CYCLE_NOW}, now`],
        ['next', 'Later cycles'],
        ['before', 'Cycles before'],
        ['', 'No cycle'],
      ]
    default:
      return [['all', 'All']]
  }
}

export function group(items: Issue[], display: Display, teamId?: string): Group[] {
  const by = display.group
  if (by === 'none') return [{ id: 'all', title: 'All', items }]
  const groups = keysOf(read(), by, teamId).map(([id, title]) => ({ id, title, items: [] as Issue[] }))
  for (const i of items) {
    const value = readField(i, by)
    // With labels an issue can stand in several groups. A key has to be there once, so the first one wins.
    const key = Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
    const found = groups.find((g) => g.id === key)
    if (found) found.items.push(i)
    else
      groups.push({
        id: key,
        title: (by === 'holder' ? person(key)?.name : project(key)?.name) ?? key,
        items: [i],
      })
  }
  const boardHides = display.layout === 'board' ? ['triage', 'canceled'] : ['triage']
  return groups.filter(
    (g) => g.items.length || (display.empty && !(by === 'status' && boardHides.includes(g.id))),
  )
}

export const children = (id: string) =>
  Object.values(read().issues)
    .filter((i) => i.parent === id)
    .sort((a, b) => STATUSES.indexOf(b.status) - STATUSES.indexOf(a.status) || a.created - b.created)

/** Share of the work that is finished, counted in points. Something started counts for a quarter. */
export function progress(items: Issue[]) {
  const real = items.filter((i) => i.status !== 'canceled')
  const size = (i: Issue) => i.estimate ?? 1
  const sum = (list: Issue[]) => list.reduce((n, i) => n + size(i), 0)
  const total = sum(real)
  const done = sum(real.filter((i) => i.status === 'done'))
  const started = sum(real.filter((i) => i.status === 'doing' || i.status === 'review'))
  return { total, done, started, share: total ? (done + started / 4) / total : 0, count: real.length }
}

/** For each day of a cycle: how much there was to do, how much was started and how much finished. */
export function burn(items: Issue[], start: number, end: number) {
  const size = (i: Issue) => i.estimate ?? 1
  const days: { day: number; scope: number; done?: number; started?: number }[] = []
  for (let day = start; day <= end; day += DAY) {
    const until = Math.min(day + DAY, clock.now)
    const there = items.filter((i) => i.status !== 'canceled' && i.created <= Math.max(until, start + DAY))
    const past = day <= clock.now
    days.push({
      day,
      scope: there.reduce((n, i) => n + size(i), 0),
      done: past
        ? there.filter((i) => i.closed && i.closed <= until).reduce((n, i) => n + size(i), 0)
        : undefined,
      started: past
        ? there
            .filter((i) => {
              const from = i.changes.find((c) => c.field === 'status' && c.to === 'doing')?.at ?? i.closed
              return from !== undefined && from <= until
            })
            .reduce((n, i) => n + size(i), 0)
        : undefined,
    })
  }
  return days
}

/** Time in each pair of hands. Everything that is not closed counts until now. */
export function stretches(i: Issue) {
  const end = i.closed ?? clock.now
  return i.holds.map((h, at) => {
    const to = Math.min(end, i.holds[at + 1]?.from ?? end)
    return { ...h, to, length: Math.max(0, to - h.from), now: at === i.holds.length - 1 && isOpen(i) }
  })
}
