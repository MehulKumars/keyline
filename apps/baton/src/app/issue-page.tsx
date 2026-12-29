import {
  ArrowLeftIcon,
  BellIcon,
  BellSlashIcon,
  CalendarBlankIcon,
  CaretDownIcon,
  CaretUpIcon,
  CubeIcon,
  EnvelopeSimpleIcon,
  EyesIcon,
  GitMergeIcon,
  GitPullRequestIcon,
  HandArrowUpIcon,
  HeartIcon,
  LifebuoyIcon,
  LinkIcon,
  PlusIcon,
  ProhibitIcon,
  RepeatIcon,
  SirenIcon,
  ThumbsUpIcon,
  WaveSineIcon,
  XIcon,
} from '@phosphor-icons/react'
import { type ReactNode, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { InlineEdit } from '@/components/ui/inline-edit'
import { Input } from '@/components/ui/input'
import { Markdown } from '@/components/ui/markdown'
import { MarkdownEditor } from '@/components/ui/markdown-editor'
import { MentionInput } from '@/components/ui/mention-input'
import { Reactions } from '@/components/ui/reactions'
import { useHotkeys } from '@/hooks/use-hotkeys'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'
import { children, stretches } from '../data/select'
import {
  comment,
  create,
  edit,
  editComment,
  issue as find,
  firstName,
  holder,
  isOpen,
  label,
  PRIORITY_NAMES,
  person,
  project,
  react,
  statusName,
  team,
  unrelate,
  useData,
  watch,
} from '../data/store'
import { ago, dueText, longDate, span, spanWords } from '../data/time'
import type { Change, Issue, RelationKind } from '../data/types'
import { Baton, isLate, PriorityIcon, StatusIcon, Tag, Tip, Who } from './bits'
import { copy, IssueMenu, linkTo } from './issue-menu'
import { ask, setUi, useUi } from './ui'

/** The whole way of an issue through people's hands. The widest part is where it waited longest. */
export function HandOff({ issue: i, onPass }: { issue: Issue; onPass?: () => void }) {
  const data = useData()
  const parts = stretches(i)
  const total = parts.reduce((n, p) => n + p.length, 0)
  const longest = Math.max(...parts.map((p) => p.length))
  return (
    <section aria-label="Whose hands it went through" className="rounded-lg border">
      <ol className="flex gap-0.5 overflow-x-auto p-3 pb-2.5">
        {parts.map((p, n) => {
          const color = person(p.who)?.color
          return (
            <li
              key={n}
              className="grid min-w-20 gap-1.5"
              style={{ flexGrow: Math.max(1, Math.sqrt(p.length / 3.6e6)), flexBasis: 0 }}
            >
              <span
                aria-hidden
                className={cn(
                  'h-3',
                  n === 0 ? 'rounded-l-full' : 'rounded-l-xs',
                  n === parts.length - 1 ? 'rounded-r-full' : 'rounded-r-xs',
                  color ? 'bg-(--who)' : 'unheld',
                  color && !p.now && 'opacity-45',
                )}
                style={{ ['--who' as string]: color }}
              />
              <span className="grid min-w-0 text-xs leading-snug">
                <span className="truncate font-medium">{p.who === data.me ? 'You' : firstName(p.who)}</span>
                <span
                  className={cn(
                    'text-muted-foreground tabular-nums',
                    p.length === longest && parts.length > 1 && 'text-foreground',
                  )}
                >
                  {spanWords(p.length)}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t py-1.5 pr-1.5 pl-3 text-sm">
        <p className="text-muted-foreground">
          {isOpen(i) ? (
            holder(i) ? (
              <>
                {holder(i) === data.me ? 'You have' : `${firstName(holder(i))} has`} had it for{' '}
                {spanWords(parts.at(-1)?.length ?? 0)}, of {spanWords(total)} in all.
              </>
            ) : (
              'Nobody has it.'
            )
          ) : (
            `Finished after ${spanWords(total)}.`
          )}
        </p>
        {isOpen(i) && onPass && (
          <Button size="sm" variant={holder(i) === data.me ? 'primary' : 'outline'} onClick={onPass}>
            <HandArrowUpIcon /> {holder(i) ? 'Pass it on' : 'Give it to someone'}
          </Button>
        )}
      </div>
    </section>
  )
}

const FIELD_ICONS: Partial<Record<Change['field'], ReactNode>> = {
  pull: <GitPullRequestIcon />,
  due: <CalendarBlankIcon />,
  project: <CubeIcon />,
  cycle: <RepeatIcon />,
}

function said(c: Change): ReactNode {
  const to = c.to
  switch (c.field) {
    case 'created':
      return 'wrote it down'
    case 'status':
      return <>moved it to {statusName(to as Issue['status'])}</>
    case 'priority':
      return <>set the priority to {PRIORITY_NAMES[Number(to)]}</>
    case 'title':
      return <>renamed it to “{to}”</>
    case 'labels':
      return to ? (
        <>
          set the labels to{' '}
          {to
            .split(' ')
            .map((l) => label(l)?.name)
            .join(', ')}
        </>
      ) : (
        'took off all labels'
      )
    case 'project':
      return to ? <>moved it to {project(to)?.name ?? 'a project'}</> : 'took it out of its project'
    case 'cycle':
      return to ? <>planned it for cycle {to}</> : 'took it out of the cycle'
    case 'estimate':
      return to ? (
        <>
          sized it at {to} {to === '1' ? 'point' : 'points'}
        </>
      ) : (
        'removed the size'
      )
    case 'due':
      return to ? <>set the due date to {longDate(Number(to))}</> : 'removed the due date'
    case 'parent':
      return to ? <>made it part of {to}</> : 'made it stand alone'
    case 'pull':
      return <>opened pull request {to}</>
    default:
      return 'changed it'
  }
}

const KINDS = [
  { id: 'yes', label: 'Agree', icon: <ThumbsUpIcon /> },
  { id: 'thanks', label: 'Thanks', icon: <HeartIcon /> },
  { id: 'seen', label: 'Looking at it', icon: <EyesIcon /> },
  { id: 'hm', label: 'Not sure', icon: <WaveSineIcon /> },
]

function Activity({ issue: i }: { issue: Issue }) {
  const data = useData()
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  type Line = { at: number; key: string; node: ReactNode; big?: boolean }
  const me = (id: string | null) => (id === data.me ? 'You' : firstName(id))
  const small = (icon: ReactNode, text: ReactNode, at: number) => (
    <div className="flex items-start gap-2.5 text-muted-foreground text-sm">
      <span aria-hidden className="mt-0.5 grid w-6 shrink-0 place-items-center [&_svg]:size-3.5">
        {icon}
      </span>
      <p className="min-w-0">
        {text} <span className="whitespace-nowrap">{ago(at)}</span>
      </p>
    </div>
  )
  const lines: Line[] = [
    ...i.changes.map((c) => ({
      at: c.at,
      key: c.id,
      node: small(
        c.field === 'status' ? (
          <StatusIcon status={c.to as Issue['status']} />
        ) : c.field === 'priority' ? (
          <PriorityIcon priority={Number(c.to) as Issue['priority']} />
        ) : (
          (FIELD_ICONS[c.field] ?? <Baton who={c.who} className="h-3" />)
        ),
        <>
          <span className="text-foreground">{me(c.who)}</span> {said(c)}
        </>,
        c.at,
      ),
    })),
    ...i.holds.slice(1).map((h, n) => ({
      at: h.from,
      key: `h${n}`,
      node: (
        <>
          {small(
            <span className="flex gap-0.5">
              <Baton who={i.holds[n]?.who} className="h-3 opacity-45" />
              <Baton who={h.who} className="h-3" />
            </span>,
            <>
              <span className="text-foreground">{me(i.holds[n]?.who ?? null)}</span>
              {i.holds[n]?.who ? ' passed it to ' : ' had it, then it went to '}
              <span className="text-foreground">{h.who === data.me ? 'you' : firstName(h.who)}</span>
            </>,
            h.from,
          )}
          {h.note && <p className="mt-1 ml-8.5 max-w-prose border-l-2 pl-3 text-sm">{h.note}</p>}
        </>
      ),
    })),
    ...i.comments.map((c) => ({
      at: c.at,
      key: c.id,
      big: true,
      node: (
        <article
          aria-label={`Comment by ${firstName(c.who)}`}
          className="group/comment rounded-lg border bg-card"
        >
          <header className="flex items-center gap-2 px-3 pt-2.5 text-sm">
            <Baton who={c.who} />
            <span className="font-medium">{person(c.who)?.name}</span>
            <span className="text-muted-foreground">
              {ago(c.at)}
              {c.edited && ', edited'}
            </span>
            {c.who === data.me && editing !== c.id && (
              <span className="-my-1 ml-auto flex opacity-0 focus-within:opacity-100 group-hover/comment:opacity-100 pointer-coarse:opacity-100">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditing(c.id)
                    setDraft(c.body)
                  }}
                >
                  Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => editComment(i.id, c.id, null)}>
                  Delete
                </Button>
              </span>
            )}
          </header>
          {editing === c.id ? (
            <Composer
              value={draft}
              onChange={setDraft}
              label="Change your comment"
              action="Save"
              onCancel={() => setEditing(null)}
              onSend={() => {
                editComment(i.id, c.id, draft)
                setEditing(null)
              }}
              className="m-2 mt-1.5"
            />
          ) : (
            <div className="px-3 pt-1 pb-3">
              <Markdown size="sm" source={c.body} />
              <Reactions
                className="mt-2"
                kinds={KINDS}
                reactions={(c.reactions ?? []).map((r) => ({
                  kind: r.kind,
                  mine: r.people.includes(data.me),
                  people: r.people.filter((p) => p !== data.me).map(firstName),
                }))}
                onToggle={(kind) => react(i.id, c.id, kind)}
              />
            </div>
          )}
        </article>
      ),
    })),
  ]
  lines.sort((a, b) => a.at - b.at)
  return (
    <ol className="grid gap-3">
      {lines.map((line) => (
        <li key={line.key} className={line.big ? 'py-1' : undefined}>
          {line.node}
        </li>
      ))}
    </ol>
  )
}

function Composer({
  value,
  onChange,
  onSend,
  onCancel,
  label: name,
  action,
  className,
}: {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onCancel?: () => void
  label: string
  action: string
  className?: string
}) {
  const data = useData()
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: catches Ctrl Enter from the field inside
    <div
      className={cn('grid gap-2', className)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && value.trim()) {
          event.preventDefault()
          onSend()
        } else if (event.key === 'Escape' && !event.defaultPrevented) (event.target as HTMLElement).blur()
      }}
    >
      <MentionInput
        id={onCancel ? undefined : 'comment'}
        aria-label={name}
        placeholder="Say something. @ for a person, # for an issue"
        value={value}
        onValueChange={onChange}
        sources={[
          {
            trigger: '@',
            name: 'People',
            items: data.people.map((p) => ({
              id: p.id,
              label: p.name.split(' ')[0] as string,
              detail: p.role,
              keywords: p.name,
              icon: <Baton who={p.id} />,
            })),
          },
          {
            trigger: '#',
            name: 'Issues',
            items: Object.values(data.issues).map((x) => ({
              id: x.id,
              label: x.id,
              detail: x.title,
              keywords: x.title,
            })),
          },
        ]}
      />
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button size="sm" variant="secondary" disabled={!value.trim()} onClick={onSend}>
          {action}
        </Button>
      </div>
    </div>
  )
}

const SOURCE_ICON = { support: <LifebuoyIcon />, alarm: <SirenIcon />, email: <EnvelopeSimpleIcon /> }

function Property({
  what,
  name,
  children: content,
}: {
  what: Parameters<typeof ask>[0]
  name: string
  children: ReactNode
}) {
  const id = useUi((ui) => ui.active)
  return (
    <div className="grid grid-cols-[5.5rem_1fr] items-center">
      <span aria-hidden className="text-muted-foreground">
        {name}
      </span>
      <Button
        variant="ghost"
        size="sm"
        data-ask={what}
        onClick={(event) => id && ask(what, [id], event.currentTarget)}
        className="h-auto min-h-control-sm min-w-0 shrink justify-start whitespace-normal text-left font-normal"
      >
        <span className="sr-only">{name}: </span>
        {content}
      </Button>
    </div>
  )
}

function Side({ issue: i }: { issue: Issue }) {
  const none = (text: string) => <span className="text-muted-foreground">{text}</span>
  const p = project(i.project)
  const milestone = p?.milestones.find((m) => m.id === i.milestone)
  return (
    <div className="grid gap-1 text-sm">
      <Property what="status" name="Status">
        <StatusIcon status={i.status} /> {statusName(i.status)}
      </Property>
      <Property what="holder" name="Has it">
        <Who who={holder(i)} />
      </Property>
      <Property what="priority" name="Priority">
        <PriorityIcon priority={i.priority} /> {PRIORITY_NAMES[i.priority]}
      </Property>
      <Property what="labels" name="Labels">
        {i.labels.length ? (
          <span className="flex flex-wrap gap-1 py-1">
            {i.labels.map((l) => (
              <Tag key={l}>{label(l)?.name}</Tag>
            ))}
          </span>
        ) : (
          none('Add')
        )}
      </Property>
      <Property what="project" name="Project">
        {p ? (
          <span className="py-1">
            {p.name}
            {milestone && <span className="block text-muted-foreground">{milestone.name}</span>}
          </span>
        ) : (
          none('None')
        )}
      </Property>
      <Property what="cycle" name="Cycle">
        {i.cycle ? `Cycle ${i.cycle}` : none('None')}
      </Property>
      <Property what="due" name="Due">
        {i.due ? (
          <span className={cn(isLate(i) && 'font-medium underline decoration-2 underline-offset-4')}>
            {dueText(i.due)}
            {isLate(i) && ', late'}
          </span>
        ) : (
          none('No date')
        )}
      </Property>
      <Property what="estimate" name="Size">
        {i.estimate ? `${i.estimate} ${i.estimate === 1 ? 'point' : 'points'}` : none('Not sized')}
      </Property>
    </div>
  )
}

const RELATION: Record<RelationKind, string> = {
  blocked: 'Waits for',
  blocks: 'Holds up',
  related: 'Related to',
  duplicate: 'Copy of',
}

function Linked({ issue: i }: { issue: Issue }) {
  const kinds = (['blocked', 'blocks', 'related', 'duplicate'] as const).filter((k) =>
    i.relations.some((r) => r.kind === k),
  )
  if (!kinds.length && !i.pull && !i.source) return null
  return (
    <dl className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 border-t pt-4 text-sm">
      {i.source && (
        <div>
          <dt className="text-muted-foreground">Came from</dt>
          <dd className="flex items-center gap-2 pt-1 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
            {SOURCE_ICON[i.source.kind]} <span className="min-w-0 truncate">{i.source.name}</span>
          </dd>
        </div>
      )}
      {i.pull && (
        <div>
          <dt className="text-muted-foreground">Pull request</dt>
          <dd className="flex items-start gap-2 pt-1 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
            {i.pull.state === 'merged' ? <GitMergeIcon /> : <GitPullRequestIcon />}
            <span>
              {i.pull.title}
              <span className="block text-muted-foreground">
                {i.pull.number}, {i.pull.state}
              </span>
            </span>
          </dd>
        </div>
      )}
      {kinds.map((kind) => (
        <div key={kind}>
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            {kind === 'blocked' && <ProhibitIcon className="size-3.5" />}
            {RELATION[kind]}
          </dt>
          {i.relations
            .filter((r) => r.kind === kind)
            .map((r) => {
              const other = find(r.id)
              return (
                other && (
                  <dd key={r.id} className="group/link flex items-center gap-2 pt-1">
                    <StatusIcon status={other.status} />
                    <AppLink
                      href={`/issue/${r.id}`}
                      className="min-w-0 flex-1 truncate underline-offset-4 hover:underline"
                    >
                      {other.title}
                    </AppLink>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove the link to ${r.id}`}
                      className="-my-1 opacity-0 focus-visible:opacity-100 group-hover/link:opacity-100 pointer-coarse:opacity-100"
                      onClick={() => unrelate(i.id, r.id)}
                    >
                      <XIcon />
                    </Button>
                  </dd>
                )
              )
            })}
        </div>
      ))}
    </dl>
  )
}

function PartsOf({ issue: i }: { issue: Issue }) {
  const parts = children(i.id)
  const [title, setTitle] = useState<string | null>(null)
  const done = parts.filter((p) => !isOpen(p)).length
  return (
    <section aria-label="Parts">
      <div className="flex items-center gap-2 pb-1 text-sm">
        <h2 className="font-medium">Parts</h2>
        {parts.length > 0 && (
          <span className="text-muted-foreground tabular-nums">
            {done} of {parts.length}
          </span>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Add a part"
          className="ml-auto text-muted-foreground"
          onClick={() => setTitle('')}
        >
          <PlusIcon />
        </Button>
      </div>
      {parts.length > 0 && (
        <ul className="divide-y divide-border/60 border-y">
          {parts.map((p) => (
            <li key={p.id} className="flex min-h-control-lg items-center gap-2.5 text-sm">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={isOpen(p) ? `Finish ${p.title}` : `Open ${p.title} again`}
                onClick={() =>
                  edit(
                    [p.id],
                    { status: isOpen(p) ? 'done' : 'todo' },
                    `${p.id} ${isOpen(p) ? 'finished' : 'opened again'}`,
                  )
                }
              >
                <StatusIcon status={p.status} />
              </Button>
              <AppLink
                href={`/issue/${p.id}`}
                className={cn(
                  'min-w-0 flex-1 truncate underline-offset-4 hover:underline',
                  !isOpen(p) && 'text-muted-foreground',
                )}
              >
                {p.title}
              </AppLink>
              <Who who={holder(p)} />
            </li>
          ))}
        </ul>
      )}
      {title !== null && (
        <form
          className="flex gap-2 pt-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (!title.trim()) return
            create(
              { team: i.team, title, parent: i.id, holder: holder(i), project: i.project, cycle: i.cycle },
              true,
            )
            setTitle('')
          }}
        >
          {/* Enter adds and stays, so that several parts can be written one after the other. */}
          <Input
            autoFocus
            aria-label="Title of the part"
            placeholder="What is one part of it?"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={() => !title.trim() && setTitle(null)}
            onKeyDown={(event) => event.key === 'Escape' && event.currentTarget.blur()}
          />
        </form>
      )}
    </section>
  )
}

export function IssueDetail({ id, narrow }: { id: string; narrow?: boolean }) {
  const data = useData()
  const i = data.issues[id]
  const [writing, setWriting] = useState<string | null>(null)
  const [text, setText] = useState('')
  if (!i) return null
  const parent = find(i.parent)
  const side = (
    <aside
      aria-label="Properties"
      className={cn(
        'grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4',
        narrow ? 'pb-2' : 'lg:w-68 lg:shrink-0',
      )}
    >
      <Side issue={i} />
      <Linked issue={i} />
    </aside>
  )
  return (
    <div
      className={cn(
        'mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-8 px-4 py-6 sm:px-6',
        narrow ? 'gap-5 py-4' : 'max-w-6xl lg:flex lg:gap-12 lg:px-10 lg:py-9',
      )}
    >
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-6">
        <div>
          {parent && (
            <AppLink
              href={`/issue/${parent.id}`}
              className="mb-2 inline-flex max-w-full items-center gap-2 text-muted-foreground text-sm underline-offset-4 hover:underline"
            >
              Part of <StatusIcon status={parent.status} className="size-3.5" />
              <span className="truncate">{parent.title}</span>
            </AppLink>
          )}
          <InlineEdit
            label="Title"
            value={i.title}
            onValueChange={(title) => edit([i.id], { title }, 'Title changed', true)}
            className={cn(
              'text-balance font-semibold leading-tight tracking-tight',
              narrow ? 'text-lg' : 'text-2xl',
            )}
          />
        </div>
        <HandOff issue={i} onPass={() => setUi({ passing: [i.id] })} />
        {narrow && side}
        {writing === null ? (
          <section aria-label="Description" className="group/body relative">
            {i.body ? (
              <Markdown
                size="sm"
                source={i.body}
                onSourceChange={(body) => edit([i.id], { body }, 'Description changed', true)}
              />
            ) : (
              <p className="text-muted-foreground">No description.</p>
            )}
            <Button variant="outline" size="sm" className="mt-3" onClick={() => setWriting(i.body)}>
              {i.body ? 'Edit' : 'Write one'}
            </Button>
          </section>
        ) : (
          <div className="grid gap-2">
            <MarkdownEditor label="Description" value={writing} onValueChange={setWriting} />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setWriting(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  edit([i.id], { body: writing }, 'Description changed')
                  setWriting(null)
                }}
              >
                Save
              </Button>
            </div>
          </div>
        )}
        <PartsOf issue={i} />
        <section aria-label="What happened" className="grid gap-4 border-t pt-5">
          <h2 className="font-medium text-sm">What happened</h2>
          <Activity issue={i} />
          <Composer
            value={text}
            onChange={setText}
            label="Comment"
            action="Comment"
            onSend={() => {
              comment(i.id, text.trim())
              setText('')
            }}
          />
        </section>
      </div>
      {!narrow && side}
    </div>
  )
}

export function IssuePage() {
  const { id = '' } = useParams()
  const data = useData()
  const navigate = useNavigate()
  const i = data.issues[id.toUpperCase()]
  const key = i?.id
  // Keys and lists act on the issue that is open.
  useEffect(() => {
    if (key) setUi({ active: key, selected: [] })
  }, [key])
  const t = team(i?.team)
  // Next and previous go through the open work of the same team, the way its list is sorted.
  const list = Object.values(data.issues)
    .filter((x) => x.team === i?.team && (isOpen(x) || x.id === key))
    .sort((a, b) => a.status.localeCompare(b.status) || a.rank - b.rank)
  const at = list.findIndex((x) => x.id === key)
  const go = (by: number) => {
    const next = list[at + by]
    if (next) navigate(`/issue/${next.id}`)
  }
  useHotkeys([
    { keys: ['j', 'arrowdown'], label: 'Next issue', group: 'Issue', run: () => go(1) },
    { keys: ['k', 'arrowup'], label: 'Issue before', group: 'Issue', run: () => go(-1) },
    { keys: 'escape', label: 'Back to the list', group: 'Issue', run: () => navigate(-1) },
    {
      keys: 'm',
      label: 'Write a comment',
      group: 'Issue',
      run: () => document.getElementById('comment')?.focus(),
    },
  ])
  if (!i || !t)
    return (
      <Empty className="my-auto">
        <EmptyTitle as="h1">There is no {id.toUpperCase()}</EmptyTitle>
        <EmptyDescription>It was deleted, or the number has a typing mistake in it.</EmptyDescription>
      </Empty>
    )
  const following = i.watchers.includes(data.me)
  return (
    <>
      <header className="flex min-h-12 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
        <Tip text="Back" keys="Esc">
          <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={() => navigate(-1)}>
            <ArrowLeftIcon />
          </Button>
        </Tip>
        <p className="flex min-w-0 items-center gap-2 text-sm">
          <AppLink
            href={`/team/${t.id}/active`}
            className="truncate text-muted-foreground underline-offset-4 hover:underline"
          >
            {t.name}
          </AppLink>
          <span className="font-medium tabular-nums">{i.id}</span>
        </p>
        <div className="ml-auto flex items-center gap-1">
          <Tip text={following ? 'Stop following' : 'Follow'}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Follow"
              aria-pressed={following}
              onClick={() => watch([i.id])}
            >
              {following ? <BellIcon weight="fill" /> : <BellSlashIcon />}
            </Button>
          </Tip>
          <Tip text="Copy link" keys="Ctrl Shift ,">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Copy link"
              onClick={() => copy(linkTo(i.id), 'Link')}
            >
              <LinkIcon />
            </Button>
          </Tip>
          <span className="px-2 text-muted-foreground text-sm tabular-nums max-sm:hidden">
            {at + 1} of {list.length}
          </span>
          <ButtonGroup label="Move between issues">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Issue before"
              disabled={at <= 0}
              onClick={() => go(-1)}
            >
              <CaretUpIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next issue"
              disabled={at >= list.length - 1}
              onClick={() => go(1)}
            >
              <CaretDownIcon />
            </Button>
          </ButtonGroup>
        </div>
      </header>
      <IssueMenu onOpen={(other) => navigate(`/issue/${other}`)}>
        <div data-anchor-page className="min-h-0 flex-1 overflow-y-auto">
          <h1 className="sr-only">{i.title}</h1>
          <IssueDetail key={i.id} id={i.id} />
        </div>
      </IssueMenu>
    </>
  )
}

/** The active issue beside the list. It changes while J and K move through the rows. */
export function Peek() {
  const id = useUi((ui) => ui.active)
  const i = find(id ?? undefined)
  return (
    <aside aria-label="Issue beside the list" className="flex w-112 shrink-0 flex-col border-l max-lg:hidden">
      <div className="flex min-h-12 items-center gap-2 border-b px-4 text-sm">
        <span className="font-medium tabular-nums">{i?.id ?? 'Nothing chosen'}</span>
        {i && (
          <AppLink
            href={`/issue/${i.id}`}
            className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Open
          </AppLink>
        )}
        <span className="ml-auto text-muted-foreground tabular-nums">
          {i && span(Date.now() - i.updated)}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={() => setUi({ peek: false })}>
          <XIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {i ? (
          <IssueDetail key={i.id} id={i.id} narrow />
        ) : (
          <p className="p-4 text-muted-foreground text-sm">Point at a row, or move with J and K.</p>
        )}
      </div>
    </aside>
  )
}
