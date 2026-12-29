import { useSyncExternalStore } from 'react'
import { toast } from '@/components/ui/toast'
import { CYCLE_NOW, DEFAULT_DISPLAY, seed } from './seed'
import { clock, DAY, startOfDay } from './time'
import type {
  Change,
  Data,
  Display,
  Field,
  Goal,
  Holder,
  Issue,
  Label,
  Notice,
  Person,
  Project,
  RelationKind,
  Rule,
  StatusId,
  Team,
  View,
} from './types'

/** Changes with the shape of the data, so an old visit never meets new code. */
const KEY = 'baton-work-3'
const PAST = 40

function load(): Data {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.issues && saved.people) return saved
  } catch {}
  return seed()
}

let data: Data = load()
const past: { data: Data; label: string }[] = []
const listeners = new Set<() => void>()
let writing: ReturnType<typeof setTimeout> | undefined

function tell() {
  for (const listener of listeners) listener()
}

function save() {
  clearTimeout(writing)
  writing = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      // Storage is full or blocked. The work lives until the page is closed.
    }
  }, 250)
}

/** Every change goes through here. With a label it can be undone. */
function commit(next: Data, label?: string) {
  if (next === data) return
  if (label) {
    past.push({ data, label })
    if (past.length > PAST) past.shift()
  }
  data = next
  save()
  tell()
}

if (typeof window !== 'undefined')
  setInterval(() => {
    clock.now = Date.now()
    data = { ...data }
    tell()
  }, 60_000)

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const read = () => data
export const useData = () => useSyncExternalStore(subscribe, read, read)

export function undo() {
  const last = past.pop()
  if (!last) return toast('Nothing to undo')
  data = last.data
  save()
  tell()
  toast(`Undone: ${last.label}`)
}

export function startAgain() {
  past.length = 0
  clock.now = Date.now()
  data = seed()
  save()
  tell()
}

/* Looking things up. */

export const person = (id: Holder | undefined): Person | undefined => data.people.find((p) => p.id === id)
export const firstName = (id: Holder | undefined) => person(id)?.name.split(' ')[0] ?? 'Nobody'
export const team = (id: string | undefined): Team | undefined =>
  data.teams.find((t) => t.id === id || t.key.toLowerCase() === id?.toLowerCase())
export const project = (id: string | undefined): Project | undefined => data.projects.find((p) => p.id === id)
export const label = (id: string): Label | undefined => data.labels.find((l) => l.id === id)
export const issue = (id: string | undefined): Issue | undefined =>
  id ? data.issues[id.toUpperCase()] : undefined

export const holder = (i: Issue): Holder => i.holds.at(-1)?.who ?? null
export const isOpen = (i: Issue) => i.status !== 'done' && i.status !== 'canceled'
export const isStarted = (i: Issue) => i.status === 'doing' || i.status === 'review'
/** How long the person who has it now has had it. */
export const heldFor = (i: Issue) => (i.closed ?? clock.now) - (i.holds.at(-1)?.from ?? i.created)

/** A cycle of a team by number. All of them start on the same day here. */
export function cycleDates(number: number, days = 14) {
  const start = startOfDay(clock.now) - 8 * DAY + (number - CYCLE_NOW) * days * DAY
  return { start, end: start + (days - 1) * DAY }
}
export { CYCLE_NOW }

/* Changing work. */

let count = 0
const newId = () => `x${Date.now().toString(36)}${count++}`

const FIELDS: Partial<Record<keyof Issue, Field>> = {
  status: 'status',
  priority: 'priority',
  title: 'title',
  labels: 'labels',
  project: 'project',
  cycle: 'cycle',
  estimate: 'estimate',
  due: 'due',
  parent: 'parent',
  team: 'team',
}

function changed(i: Issue, patch: Partial<Issue>): Issue {
  const now = Date.now()
  const changes: Change[] = []
  for (const key of Object.keys(patch) as (keyof Issue)[]) {
    const field = FIELDS[key]
    if (!field || JSON.stringify(i[key]) === JSON.stringify(patch[key])) continue
    // Several quick changes of the same thing are told once.
    const last = i.changes.at(-1)
    const again = last?.field === field && last.who === data.me && now - last.at < 60_000
    if (again) i = { ...i, changes: i.changes.slice(0, -1) }
    const value = patch[key]
    changes.push({
      id: newId(),
      who: data.me,
      at: now,
      field,
      to: Array.isArray(value) ? value.join(' ') : value === undefined ? undefined : String(value),
    })
  }
  const next = { ...i, ...patch, updated: now, changes: [...i.changes, ...changes] }
  if (patch.status) {
    const closes = patch.status === 'done' || patch.status === 'canceled'
    next.closed = closes ? (i.closed ?? now) : undefined
    // Accepted from triage or picked up from the backlog: it belongs to the cycle that runs.
    if (patch.status === 'doing' && next.cycle === undefined) next.cycle = CYCLE_NOW
    // Nobody had it and someone started: they have it now.
    if (patch.status === 'doing' && holder(next) === null) next.holds = held(next, data.me)
  }
  return next
}

/** The holds after a pass. Something nobody had for a moment does not become a stretch of its own. */
function held(i: Issue, who: Holder, note?: string): Issue['holds'] {
  const now = Date.now()
  const last = i.holds.at(-1)
  if (last && last.who === who) return note ? [...i.holds.slice(0, -1), { ...last, note }] : i.holds
  const kept = last && now - last.from < 60_000 && i.holds.length > 1 ? i.holds.slice(0, -1) : i.holds
  return kept.at(-1)?.who === who ? kept : [...kept, { who, from: now, note }]
}

const say = (ids: string[]) => (ids.length === 1 ? (ids[0] as string) : `${ids.length} issues`)

function each(ids: string[], change: (i: Issue) => Issue, label: string, quiet?: boolean) {
  const issues = { ...data.issues }
  for (const id of ids) if (issues[id]) issues[id] = change(issues[id])
  commit({ ...data, issues }, label)
  if (!quiet) toast(label, { action: { label: 'Undo', onClick: undo }, timeout: 5000 })
}

export function edit(ids: string[], patch: Partial<Issue>, label: string, quiet?: boolean) {
  each(ids, (i) => changed(i, patch), label, quiet)
}

export const statusName = (id: StatusId) => data.statusNames[id] ?? STATUS_NAMES[id]
export const STATUS_NAMES: Record<StatusId, string> = {
  triage: 'New',
  backlog: 'Backlog',
  todo: 'To do',
  doing: 'In progress',
  review: 'In review',
  done: 'Done',
  canceled: 'Dropped',
}
export const STATUSES = Object.keys(STATUS_NAMES) as StatusId[]
export const PRIORITY_NAMES = ['No priority', 'Urgent', 'High', 'Medium', 'Low'] as const

export const setStatus = (ids: string[], status: StatusId, quiet?: boolean) =>
  edit(ids, { status }, `${say(ids)} to ${statusName(status)}`, quiet)

/** The act the product is named after. */
export function pass(ids: string[], who: Holder, note?: string) {
  const now = Date.now()
  each(
    ids,
    (i) => ({
      ...i,
      holds: held(i, who, note),
      updated: now,
      watchers: who && !i.watchers.includes(who) ? [...i.watchers, who] : i.watchers,
    }),
    who ? `${say(ids)} passed to ${firstName(who)}` : `${say(ids)} put down`,
  )
}

export function toggleLabels(ids: string[], next: string[], mixed: string[] = []) {
  each(
    ids,
    (i) => {
      // What is on for some and was not touched stays as it is.
      const untouched = mixed.filter((l) => !next.includes(l) && i.labels.includes(l))
      return changed(i, { labels: [...new Set([...next, ...untouched])] })
    },
    `Labels of ${say(ids)}`,
    true,
  )
}

export function addLabel(name: string) {
  const id = newId()
  commit({ ...data, labels: [...data.labels, { id, name }] })
  return id
}
export const renameLabel = (id: string, name: string) =>
  commit({ ...data, labels: data.labels.map((l) => (l.id === id ? { ...l, name } : l)) }, `Label ${name}`)
export function removeLabel(id: string) {
  const issues = Object.fromEntries(
    Object.entries(data.issues).map(([key, i]) => [
      key,
      i.labels.includes(id) ? { ...i, labels: i.labels.filter((l) => l !== id) } : i,
    ]),
  )
  const name = label(id)?.name
  commit({ ...data, issues, labels: data.labels.filter((l) => l.id !== id) }, `Label ${name} removed`)
  toast(`Label ${name} removed`, { action: { label: 'Undo', onClick: undo } })
}

export function nextNumber(teamId: string) {
  const numbers = Object.values(data.issues)
    .filter((i) => i.team === teamId)
    .map((i) => Number(i.id.split('-')[1]))
  return Math.max(0, ...numbers) + 1
}

export interface Draft {
  team: string
  title: string
  body?: string
  status?: StatusId
  priority?: Issue['priority']
  holder?: Holder
  labels?: string[]
  project?: string
  milestone?: string
  cycle?: number
  estimate?: number
  due?: number
  parent?: string
}

export function create(draft: Draft, quiet?: boolean) {
  const now = Date.now()
  const t = team(draft.team) as Team
  const id = `${t.key}-${nextNumber(t.id)}`
  const status = draft.status ?? 'todo'
  const made: Issue = {
    id,
    team: t.id,
    title: draft.title.trim(),
    body: draft.body?.trim() ?? '',
    status,
    priority: draft.priority ?? 0,
    holds: [{ who: draft.holder ?? null, from: now }],
    creator: data.me,
    labels: draft.labels ?? [],
    project: draft.project,
    milestone: draft.milestone,
    cycle: draft.cycle,
    estimate: draft.estimate,
    due: draft.due,
    parent: draft.parent,
    relations: [],
    created: now,
    updated: now,
    closed: status === 'done' || status === 'canceled' ? now : undefined,
    rank: Math.min(0, ...Object.values(data.issues).map((i) => i.rank)) - 1,
    comments: [],
    changes: [{ id: newId(), who: data.me, at: now, field: 'created' }],
    watchers: [...new Set([data.me, ...(draft.holder ? [draft.holder] : [])])],
  }
  commit({ ...data, issues: { ...data.issues, [id]: made } }, `${id} created`)
  if (!quiet) toast.success(`${id} created`, { description: made.title })
  return id
}

export function remove(ids: string[]) {
  const issues = Object.fromEntries(
    Object.entries(data.issues)
      .filter(([id]) => !ids.includes(id))
      .map(([id, i]) => [
        id,
        {
          ...i,
          parent: i.parent && ids.includes(i.parent) ? undefined : i.parent,
          relations: i.relations.filter((r) => !ids.includes(r.id)),
        },
      ]),
  )
  commit(
    { ...data, issues, notices: data.notices.filter((n) => !ids.includes(n.issue)) },
    `${say(ids)} deleted`,
  )
  toast(`${say(ids)} deleted`, { action: { label: 'Undo', onClick: undo } })
}

const OTHER: Record<RelationKind, RelationKind> = {
  blocks: 'blocked',
  blocked: 'blocks',
  related: 'related',
  duplicate: 'duplicate',
}
export function relate(id: string, kind: RelationKind, other: string) {
  const [a, b] = [data.issues[id], data.issues[other]]
  if (!a || !b || id === other) return
  const link = (i: Issue, k: RelationKind, to: string): Issue => ({
    ...i,
    relations: [...i.relations.filter((r) => r.id !== to), { kind: k, id: to }],
    updated: Date.now(),
  })
  let one = link(a, kind, other)
  if (kind === 'duplicate') one = changed(one, { status: 'canceled' })
  commit(
    { ...data, issues: { ...data.issues, [id]: one, [other]: link(b, OTHER[kind], id) } },
    `${id} linked to ${other}`,
  )
  toast(`${id} linked to ${other}`, { action: { label: 'Undo', onClick: undo } })
}
export function unrelate(id: string, other: string) {
  const issues = { ...data.issues }
  for (const [one, two] of [
    [id, other],
    [other, id],
  ] as const) {
    const i = issues[one]
    if (i) issues[one] = { ...i, relations: i.relations.filter((r) => r.id !== two) }
  }
  commit({ ...data, issues }, `${id} and ${other} no longer linked`)
}

export function comment(id: string, body: string) {
  const i = data.issues[id]
  if (!i) return
  const now = Date.now()
  const made = { id: newId(), who: data.me, at: now, body }
  commit({
    ...data,
    issues: {
      ...data.issues,
      [id]: {
        ...i,
        comments: [...i.comments, made],
        updated: now,
        watchers: [...new Set([...i.watchers, data.me])],
      },
    },
  })
}
export function editComment(id: string, commentId: string, body: string | null) {
  const i = data.issues[id]
  if (!i) return
  const comments =
    body === null
      ? i.comments.filter((c) => c.id !== commentId)
      : i.comments.map((c) => (c.id === commentId ? { ...c, body, edited: true } : c))
  commit(
    { ...data, issues: { ...data.issues, [id]: { ...i, comments } } },
    body === null ? 'Comment deleted' : 'Comment changed',
  )
  if (body === null) toast('Comment deleted', { action: { label: 'Undo', onClick: undo } })
}
export function react(id: string, commentId: string, kind: string) {
  const i = data.issues[id]
  if (!i) return
  const comments = i.comments.map((c) => {
    if (c.id !== commentId) return c
    const list = c.reactions ?? []
    const mine = list.find((r) => r.kind === kind)
    const people = mine?.people.includes(data.me)
      ? mine.people.filter((p) => p !== data.me)
      : [...(mine?.people ?? []), data.me]
    return {
      ...c,
      reactions: [...list.filter((r) => r.kind !== kind), { kind, people }].filter((r) => r.people.length),
    }
  })
  commit({ ...data, issues: { ...data.issues, [id]: { ...i, comments } } })
}

export function watch(ids: string[]) {
  const all = ids.every((id) => data.issues[id]?.watchers.includes(data.me))
  each(
    ids,
    (i) => ({
      ...i,
      watchers: all ? i.watchers.filter((p) => p !== data.me) : [...new Set([...i.watchers, data.me])],
    }),
    all ? `No longer following ${say(ids)}` : `Following ${say(ids)}`,
  )
}

/** Puts an issue in a column at an index, and gives it a place in the manual order between its neighbours. */
export function place(id: string, patch: Partial<Issue> & { who?: Holder }, before?: string, after?: string) {
  const i = data.issues[id]
  if (!i) return
  const { who, ...rest } = patch
  const [a, b] = [before && data.issues[before]?.rank, after && data.issues[after]?.rank]
  const rank =
    typeof a === 'number' && typeof b === 'number'
      ? (a + b) / 2
      : typeof a === 'number'
        ? a + 1
        : typeof b === 'number'
          ? b - 1
          : i.rank
  let next = changed(i, rest)
  if (who !== undefined) next = { ...next, holds: held(next, who) }
  commit({ ...data, issues: { ...data.issues, [id]: { ...next, rank } } }, `${id} moved`)
}

/* Pages, views, projects, inbox. */

export function setPage(
  path: string,
  page: Partial<{ display: Display; rules: Rule[] }>,
  base: { display: Display; rules: Rule[] },
) {
  commit({ ...data, pages: { ...data.pages, [path]: { ...base, ...data.pages[path], ...page } } })
}
export function forgetPage(path: string) {
  const { [path]: _, ...pages } = data.pages
  commit({ ...data, pages })
}
export { DEFAULT_DISPLAY }

export function saveView(view: Omit<View, 'id' | 'owner'>) {
  const id = newId()
  commit({ ...data, views: [...data.views, { ...view, id, owner: data.me }] }, `View ${view.name}`)
  toast.success(`Saved as “${view.name}”`)
  return id
}
export const editView = (id: string, patch: Partial<View>) =>
  commit({ ...data, views: data.views.map((v) => (v.id === id ? { ...v, ...patch } : v)) }, 'View changed')
export function removeView(id: string) {
  const { [`/view/${id}`]: _, ...pages } = data.pages
  commit(
    {
      ...data,
      pages,
      views: data.views.filter((v) => v.id !== id),
      kept: data.kept.filter((k) => k.path !== `/view/${id}`),
    },
    'View deleted',
  )
  toast('View deleted', { action: { label: 'Undo', onClick: undo } })
}

export function toggleKept(path: string, label: string) {
  const has = data.kept.some((k) => k.path === path)
  commit({ ...data, kept: has ? data.kept.filter((k) => k.path !== path) : [...data.kept, { path, label }] })
}

export function editProject(id: string, patch: Partial<Project>, label?: string) {
  commit(
    { ...data, projects: data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) },
    label ?? 'Project changed',
  )
  if (label) toast(label, { action: { label: 'Undo', onClick: undo } })
}
export function addProject(name: string, teamId: string) {
  const id = newId()
  const made: Project = {
    id,
    name,
    summary: '',
    body: '',
    teams: [teamId],
    lead: data.me,
    status: 'planned',
    priority: 0,
    start: startOfDay(clock.now),
    end: startOfDay(clock.now) + 42 * DAY,
    milestones: [],
    updates: [],
  }
  commit({ ...data, projects: [...data.projects, made] }, `Project ${name}`)
  return id
}
export function postUpdate(id: string, health: Project['updates'][number]['health'], body: string) {
  const p = project(id)
  if (!p) return
  const made = { id: newId(), who: data.me, at: Date.now(), health, body }
  editProject(id, { updates: [made, ...p.updates] })
  toast.success('Update posted')
}
export function addMilestone(id: string, name: string, at: number) {
  const p = project(id)
  if (p)
    editProject(id, { milestones: [...p.milestones, { id: newId(), name, at }].sort((a, b) => a.at - b.at) })
}
export const goal = (id: string | undefined): Goal | undefined => data.goals.find((g) => g.id === id)

export function editNotices(ids: string[], patch: Partial<Notice>, label?: string) {
  commit({ ...data, notices: data.notices.map((n) => (ids.includes(n.id) ? { ...n, ...patch } : n)) }, label)
  if (label) toast(label, { action: { label: 'Undo', onClick: undo } })
}
export const isWaiting = (n: Notice) => !n.done && (!n.snoozed || n.snoozed <= clock.now)

export const setStatusName = (id: StatusId, name: string) =>
  commit({ ...data, statusNames: { ...data.statusNames, [id]: name || undefined } }, 'Status renamed')
export const setLongHold = (days: number) => commit({ ...data, longHold: days })
export const setMe = (id: string) => commit({ ...data, me: id })

export function bring(rows: Draft[]) {
  for (const row of rows) create(row, true)
  toast.success(`${rows.length} ${rows.length === 1 ? 'issue' : 'issues'} brought in`)
}
