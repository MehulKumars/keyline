export type PersonId = string
/** `null` is nobody. */
export type Holder = PersonId | null

export interface Person {
  id: PersonId
  name: string
  role: string
  /** A CSS variable. The one colour that means this person everywhere. */
  color: string
  email: string
}

export type StatusId = 'triage' | 'backlog' | 'todo' | 'doing' | 'review' | 'done' | 'canceled'
export type Priority = 0 | 1 | 2 | 3 | 4

export interface Team {
  id: string
  /** The start of every issue number: BOK-142. */
  key: string
  name: string
  about: string
  members: PersonId[]
  /** Days a cycle lasts. */
  cycleDays: number
}

export interface Label {
  id: string
  name: string
}

/** Someone had it from this moment until the next hold, or until it was closed. */
export interface Hold {
  who: Holder
  from: number
  /** What was said when it was passed on. */
  note?: string
}

export interface Comment {
  id: string
  who: PersonId
  at: number
  body: string
  edited?: boolean
  reactions?: { kind: string; people: PersonId[] }[]
}

export type Field =
  'status' | 'priority' | 'title' | 'labels' | 'project' | 'cycle' | 'estimate' | 'due' | 'parent' | 'team'

export interface Change {
  id: string
  who: PersonId
  at: number
  field: Field | 'created' | 'relation' | 'pull'
  to?: string
}

export type RelationKind = 'blocks' | 'blocked' | 'related' | 'duplicate'

export interface Issue {
  id: string
  team: string
  title: string
  body: string
  status: StatusId
  priority: Priority
  holds: Hold[]
  creator: PersonId
  labels: string[]
  project?: string
  milestone?: string
  /** The number of a cycle of its team. */
  cycle?: number
  estimate?: number
  /** Start of the day. */
  due?: number
  parent?: string
  relations: { kind: RelationKind; id: string }[]
  created: number
  updated: number
  closed?: number
  /** Place in a manual order. Lower is higher up. */
  rank: number
  comments: Comment[]
  changes: Change[]
  watchers: PersonId[]
  /** Work on the code, as the code host reports it. */
  pull?: { number: number; title: string; state: 'open' | 'merged' | 'draft' }
  /** Where it came from when nobody on the team wrote it. */
  source?: { kind: 'support' | 'alarm' | 'email'; name: string }
  snoozed?: number
}

export type Health = 'good' | 'risk' | 'late'

export interface Project {
  id: string
  name: string
  summary: string
  body: string
  teams: string[]
  lead: PersonId
  status: 'idea' | 'planned' | 'running' | 'paused' | 'finished'
  priority: Priority
  start: number
  end: number
  milestones: { id: string; name: string; at: number }[]
  updates: { id: string; who: PersonId; at: number; health: Health; body: string }[]
  goal?: string
}

/** What the projects are for. */
export interface Goal {
  id: string
  name: string
  summary: string
  owner: PersonId
  end: number
}

export interface Rule {
  field: string
  not?: boolean
  values: string[]
}

export type GroupBy = 'status' | 'holder' | 'priority' | 'project' | 'label' | 'cycle' | 'team' | 'none'
export type OrderBy = 'priority' | 'held' | 'updated' | 'created' | 'due' | 'manual'
export type Shown = 'id' | 'trail' | 'labels' | 'project' | 'due' | 'estimate' | 'cycle' | 'pull' | 'updated'

export interface Display {
  layout: 'list' | 'board'
  group: GroupBy
  order: OrderBy
  closed: 'none' | 'week' | 'all'
  subIssues: boolean
  empty: boolean
  shown: Shown[]
}

export interface View {
  id: string
  name: string
  about?: string
  team?: string
  rules: Rule[]
  display: Display
  owner: PersonId
}

export interface Notice {
  id: string
  issue: string
  who: PersonId
  at: number
  kind: 'passed' | 'comment' | 'mention' | 'status' | 'due' | 'late' | 'review'
  text: string
  read: boolean
  snoozed?: number
  done?: boolean
}

export interface Data {
  me: PersonId
  people: Person[]
  teams: Team[]
  labels: Label[]
  issues: Record<string, Issue>
  projects: Project[]
  goals: Goal[]
  views: View[]
  notices: Notice[]
  /** Paths kept at the top of the sidebar. */
  kept: { path: string; label: string }[]
  /** Display and filters of each page, so it looks the same next time. */
  pages: Record<string, { display: Display; rules: Rule[] }>
  /** The name of a status can be changed. What it means cannot. */
  statusNames: Partial<Record<StatusId, string>>
  /** Days after which a hold counts as long. */
  longHold: number
}
