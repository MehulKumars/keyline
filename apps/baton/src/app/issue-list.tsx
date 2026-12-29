import { CheckIcon, HandArrowUpIcon, PlusIcon, TagIcon, TrashIcon } from '@phosphor-icons/react'
import type { MouseEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Board, type BoardCard } from '@/components/blocks/board'
import { ActionBar } from '@/components/ui/action-bar'
import { Button } from '@/components/ui/button'
import { RowList } from '@/components/ui/row-list'
import { cn } from '@/lib/cn'
import type { Group } from '../data/select'
import { children as childrenOf } from '../data/select'
import { holder, isOpen, issue, label, place, project, remove, useData } from '../data/store'
import { span } from '../data/time'
import type { Display, GroupBy, Issue, Priority, Shown, StatusId } from '../data/types'
import { Baton, Due, Held, PriorityIcon, PullMark, StatusIcon, Tag, Trail, Who } from './bits'
import { IssueMenu } from './issue-menu'
import { ask, setUi, useUi } from './ui'

const iconButton =
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm -outline-offset-1 transition-colors duration-quick hover:bg-foreground/8 pointer-coarse:size-9'

const asker =
  (what: Parameters<typeof ask>[0], id: string) =>
  (event: MouseEvent<HTMLElement>): void => {
    event.stopPropagation()
    ask(what, [id], event.currentTarget)
  }

/** What a group stands for, as the change that putting an issue into it makes. */
export function patchFor(by: GroupBy, id: string): Partial<Issue> & { who?: string | null } {
  if (by === 'status') return { status: id as StatusId }
  if (by === 'holder') return { who: id || null }
  if (by === 'priority') return { priority: Number(id) as Priority }
  if (by === 'project') return { project: id || undefined }
  return {}
}

export function GroupIcon({ by, id }: { by: GroupBy; id: string }): ReactNode {
  if (by === 'status') return <StatusIcon status={id as StatusId} />
  if (by === 'holder') return <Baton who={id || null} className="mx-1" />
  if (by === 'priority') return <PriorityIcon priority={Number(id) as Priority} />
  return null
}

function Parts({ id }: { id: string }) {
  const parts = childrenOf(id)
  if (!parts.length) return null
  const done = parts.filter((p) => !isOpen(p)).length
  return (
    <span
      title={`${done} of ${parts.length} parts finished`}
      className="shrink-0 text-muted-foreground text-xs tabular-nums"
    >
      {done}/{parts.length}
    </span>
  )
}

export function IssueRow({
  issue: i,
  shown,
  by,
  me,
  long,
}: {
  issue: Issue
  shown: Shown[]
  by: GroupBy
  me: string
  long: number
}) {
  const has = (key: Shown) => shown.includes(key)
  const who = holder(i)
  const closed = !isOpen(i)
  return (
    <>
      <button
        type="button"
        className={cn(iconButton, 'max-sm:hidden')}
        aria-label="Change priority"
        onClick={asker('priority', i.id)}
      >
        <PriorityIcon priority={i.priority} />
      </button>
      {has('id') && (
        <span className="w-17 shrink-0 text-muted-foreground tabular-nums max-sm:hidden">{i.id}</span>
      )}
      <button
        type="button"
        data-anchor
        className={cn(iconButton, '-mx-0.5')}
        aria-label="Change status"
        onClick={asker('status', i.id)}
      >
        <StatusIcon status={i.status} />
      </button>
      <span className={cn('min-w-0 truncate', closed && 'text-muted-foreground')}>{i.title}</span>
      <Parts id={i.id} />
      <span className="ml-auto flex shrink-0 items-center gap-2.5 max-sm:hidden">
        {has('pull') && <PullMark issue={i} className="max-lg:hidden" />}
        {has('labels') &&
          i.labels.slice(0, 2).map((l) => (
            <Tag key={l} className="max-xl:hidden">
              {label(l)?.name}
            </Tag>
          ))}
        {has('project') && by !== 'project' && i.project && (
          <span className="max-w-44 truncate text-muted-foreground max-xl:hidden">
            {project(i.project)?.name}
          </span>
        )}
        {has('cycle') && i.cycle && (
          <span className="text-muted-foreground tabular-nums">Cycle {i.cycle}</span>
        )}
        {has('estimate') && i.estimate && (
          <span title={`${i.estimate} points`} className="w-5 text-right text-muted-foreground tabular-nums">
            {i.estimate}
          </span>
        )}
        {has('due') && <Due issue={i} className="text-xs" />}
        {has('updated') && (
          <span className="w-9 text-right text-muted-foreground text-xs tabular-nums">
            {span(Date.now() - i.updated)}
          </span>
        )}
      </span>
      {has('trail') && <Trail issue={i} className="w-20 shrink-0 max-md:hidden" />}
      <button
        type="button"
        aria-label={who ? `With ${who === me ? 'you' : ''}. Pass it on` : 'Give it to someone'}
        onClick={asker('holder', i.id)}
        className="-mx-1 flex h-6 shrink-0 cursor-pointer items-center rounded-sm px-1.5 text-left -outline-offset-1 transition-colors duration-quick hover:bg-foreground/8 pointer-coarse:h-9 max-sm:ml-auto sm:w-20"
      >
        <Who who={who} you={me} className="max-sm:[&>span:last-child]:sr-only" />
      </button>
      <Held issue={i} long={long} className="w-8 shrink-0 text-right text-xs" />
    </>
  )
}

function IssueCard({
  issue: i,
  shown,
  by,
  me,
  long,
}: {
  issue: Issue
  shown: Shown[]
  by: GroupBy
  me: string
  long: number
}) {
  const has = (key: Shown) => shown.includes(key)
  const who = holder(i)
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2 text-muted-foreground text-xs">
        {has('id') && <span className="tabular-nums">{i.id}</span>}
        <Parts id={i.id} />
        <span className="ml-auto flex items-center gap-1">
          {has('pull') && <PullMark issue={i} />}
          <button
            type="button"
            className={cn(iconButton, '-my-1 -mr-1')}
            aria-label="Change priority"
            onClick={asker('priority', i.id)}
          >
            <PriorityIcon priority={i.priority} className="size-3.5" />
          </button>
        </span>
      </div>
      <p className="line-clamp-3 leading-snug">
        {by !== 'status' && (
          <StatusIcon status={i.status} className="mr-1.5 inline size-3.5 align-[-0.15em]" />
        )}
        {i.title}
      </p>
      {((has('labels') && i.labels.length > 0) || (has('due') && i.due)) && (
        <div className="flex flex-wrap items-center gap-1">
          {has('labels') && i.labels.slice(0, 2).map((l) => <Tag key={l}>{label(l)?.name}</Tag>)}
          {has('due') && <Due issue={i} className="ml-auto text-xs" />}
        </div>
      )}
      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
        <button
          type="button"
          aria-label="Pass it on"
          onClick={asker('holder', i.id)}
          className="-mx-1.5 flex h-6 min-w-0 cursor-pointer items-center rounded-sm px-1.5 -outline-offset-1 hover:bg-foreground/8"
        >
          <Who who={who} you={me} />
        </button>
        <Held issue={i} long={long} />
      </div>
      {has('trail') && <Trail issue={i} className="-mb-0.5 h-1.5 w-full" />}
    </div>
  )
}

export interface IssuesProps {
  label: string
  groups: Group[]
  display: Display
  /** Fills in what a new issue in this group starts with. */
  onAdd?: (group: Group) => void
  empty: ReactNode
  className?: string
}

/** The issues of a page, as rows or as a board, with everything that can be done to them. */
export function Issues({ label: name, groups, display, onAdd, empty, className }: IssuesProps) {
  const data = useData()
  const navigate = useNavigate()
  const active = useUi((ui) => ui.active)
  const selected = useUi((ui) => ui.selected)
  const open = (id: string) => navigate(`/issue/${id}`)
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const by = display.group

  if (!total && !display.empty) return empty

  const shared = { shown: display.shown, by, me: data.me, long: data.longHold }
  const bar = (
    <ActionBar
      position="fixed"
      className="md:left-60"
      count={selected.length}
      total={total}
      onSelectAll={() => setUi({ selected: groups.flatMap((g) => g.items.map((i) => i.id)) })}
      onClear={() => setUi({ selected: [] })}
      actions={[
        { id: 'pass', label: 'Pass to', icon: <HandArrowUpIcon />, onClick: () => ask('holder', selected) },
        { id: 'status', label: 'Status', icon: <CheckIcon />, onClick: () => ask('status', selected) },
        { id: 'labels', label: 'Labels', icon: <TagIcon />, onClick: () => ask('labels', selected) },
        {
          id: 'delete',
          label: 'Delete',
          icon: <TrashIcon />,
          onClick: () => {
            remove(selected)
            setUi({ selected: [], active: null })
          },
        },
      ]}
    />
  )

  if (display.layout === 'board') {
    const cards: (BoardCard & { issue: Issue })[] = groups.flatMap((g) =>
      g.items.map((i) => ({ id: i.id, column: g.id || '-', title: `${i.id}, ${i.title}`, issue: i })),
    )
    return (
      <>
        <IssueMenu onOpen={open}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: only notes which card the pointer is on */}
          <div
            className={cn('min-h-0 flex-1', className)}
            onPointerOver={(event) => {
              const id = (event.target as HTMLElement).closest<HTMLElement>('[data-card]')?.dataset.card
              if (id && id !== active) setUi({ active: id })
            }}
            onFocus={(event) => {
              const id = (event.target as HTMLElement).dataset.card
              if (id) setUi({ active: id })
            }}
          >
            <Board
              label={name}
              className="h-full p-3 pb-3"
              columns={groups.map((g) => ({
                id: g.id || '-',
                title: g.title,
                icon: <GroupIcon by={by} id={g.id} />,
              }))}
              cards={cards}
              renderMenu={false}
              onOpen={(card) => open(card.id)}
              onAdd={
                onAdd &&
                ((column) => {
                  const g = groups.find((x) => (x.id || '-') === column)
                  if (g) onAdd(g)
                })
              }
              onMove={(id, column, index) => {
                const rest = cards.filter((c) => c.column === column && c.id !== id)
                const now = issue(id)
                if (!now) return
                place(id, patchFor(by, column === '-' ? '' : column), rest[index - 1]?.id, rest[index]?.id)
              }}
              renderCard={(card) => <IssueCard issue={card.issue} {...shared} />}
            />
          </div>
        </IssueMenu>
        {bar}
      </>
    )
  }

  return (
    <>
      <IssueMenu onOpen={open}>
        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain pb-24', className)}>
          <RowList
            label={name}
            keys="page"
            hideHeadings={by === 'none'}
            sections={groups.map((g) => ({
              id: g.id || '-',
              title: g.title,
              icon: <GroupIcon by={by} id={g.id} />,
              items: g.items,
              action: onAdd && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`New issue in ${g.title}`}
                  className="text-muted-foreground"
                  onClick={() => onAdd(g)}
                >
                  <PlusIcon />
                </Button>
              ),
            }))}
            getKey={(i) => i.id}
            getLabel={(i) => `${i.id}, ${i.title}`}
            selected={selected}
            onSelectedChange={(next) => setUi({ selected: next })}
            active={active}
            onActiveChange={(next) => setUi({ active: next })}
            onOpen={(i) => open(i.id)}
            renderRow={(i) => <IssueRow issue={i} {...shared} />}
          />
        </div>
      </IssueMenu>
      {bar}
    </>
  )
}
