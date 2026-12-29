import {
  ArrowSquareOutIcon,
  BellIcon,
  CalendarBlankIcon,
  CopySimpleIcon,
  CubeIcon,
  FlagIcon,
  GitBranchIcon,
  HandArrowUpIcon,
  LinkIcon,
  LinkSimpleIcon,
  RepeatIcon,
  TagIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import type { ReactElement } from 'react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import { toast } from '@/components/ui/toast'
import { edit, holder, issue, pass, read, remove, setStatus, useData, watch } from '../data/store'
import type { Issue, Priority, StatusId } from '../data/types'
import { StatusIcon } from './bits'
import { peopleOptions, priorityOptions, statusOptions } from './options'
import { type Ask, ask, getUi, setUi, useUi } from './ui'

export async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(`${what} copied`, { description: text })
  } catch {
    toast.error('The browser did not allow copying', { description: text })
  }
}
export const linkTo = (id: string) => `${location.origin}${location.pathname}#/issue/${id}`
export const branchName = (i: Issue) =>
  `${i.id.toLowerCase()}-${i.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
    .replace(/-$/, '')}`

/** One menu around a list or a board. It is about the row that was pressed, or about all that are selected. */
export function IssueMenu({ children, onOpen }: { children: ReactElement; onOpen: (id: string) => void }) {
  return (
    <ContextMenu
      onOpenChange={(open) => {
        // A press on a row that is not selected is about that row alone.
        const { active, selected } = getUi()
        if (open && active && selected.length && !selected.includes(active)) setUi({ selected: [] })
      }}
    >
      <ContextMenuTrigger render={children} />
      <Items onOpen={onOpen} />
    </ContextMenu>
  )
}
function Items({ onOpen }: { onOpen: (id: string) => void }) {
  useData()
  const active = useUi((ui) => ui.active)
  const selected = useUi((ui) => ui.selected)
  const ids = selected.length ? selected : active ? [active] : []
  const first = issue(ids[0])
  if (!first) return <ContextMenuContent>{null}</ContextMenuContent>
  const single = ids.length === 1
  const same = <T,>(value: (i: Issue) => T) =>
    ids.every((id) => value(issue(id) ?? first) === value(first)) ? value(first) : ''
  const askLater = (what: Ask) => () => requestAnimationFrame(() => ask(what, ids))
  return (
    <ContextMenuContent className="min-w-60">
      <ContextMenuGroup>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <StatusIcon status={first.status} /> Status
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={same((i) => i.status)}
              onValueChange={(v) => setStatus(ids, v as StatusId)}
            >
              {statusOptions().map((o) => (
                <ContextMenuRadioItem key={o.value} value={o.value} closeOnClick>
                  {o.icon} {o.label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <HandArrowUpIcon /> Pass to
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={same((i) => holder(i) ?? '')}
              onValueChange={(v) => pass(ids, v || null)}
            >
              {peopleOptions(first.team).map((o) => (
                <ContextMenuRadioItem key={o.value} value={o.value} closeOnClick>
                  {o.icon} {o.label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <FlagIcon /> Priority
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup
              value={same((i) => String(i.priority))}
              onValueChange={(v) => edit(ids, { priority: Number(v) as Priority }, 'Priority changed', true)}
            >
              {priorityOptions().map((o) => (
                <ContextMenuRadioItem key={o.value} value={o.value} closeOnClick>
                  {o.icon} {o.label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem onClick={askLater('labels')}>
          <TagIcon /> Labels <ContextMenuShortcut>L</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={askLater('project')}>
          <CubeIcon /> Project <ContextMenuShortcut>Shift P</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={askLater('cycle')}>
          <RepeatIcon /> Cycle <ContextMenuShortcut>Shift C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={askLater('due')}>
          <CalendarBlankIcon /> Due date <ContextMenuShortcut>D</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuGroup>
      {single && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => onOpen(first.id)}>
            <ArrowSquareOutIcon /> Open <ContextMenuShortcut>Enter</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <LinkSimpleIcon /> Link to another
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={askLater('parent')}>It is part of</ContextMenuItem>
              <ContextMenuItem onClick={askLater('blocked')}>It waits for</ContextMenuItem>
              <ContextMenuItem onClick={askLater('blocks')}>It holds up</ContextMenuItem>
              <ContextMenuItem onClick={askLater('related')}>It is related to</ContextMenuItem>
              <ContextMenuItem onClick={askLater('duplicate')}>It is a copy of</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <CopySimpleIcon /> Copy
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={() => copy(linkTo(first.id), 'Link')}>
                <LinkIcon /> Link
              </ContextMenuItem>
              <ContextMenuItem onClick={() => copy(first.id, 'Number')}>
                <CopySimpleIcon /> Number
              </ContextMenuItem>
              <ContextMenuItem onClick={() => copy(branchName(first), 'Branch name')}>
                <GitBranchIcon /> Branch name
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </>
      )}
      <ContextMenuSeparator />
      <ContextMenuItem onClick={() => watch(ids)}>
        <BellIcon />{' '}
        {ids.every((id) => issue(id)?.watchers.includes(read().me)) ? 'Stop following' : 'Follow'}
      </ContextMenuItem>
      <ContextMenuItem
        variant="destructive"
        onClick={() => {
          remove(ids)
          setUi({ selected: [], active: null })
        }}
      >
        <TrashIcon /> Delete
      </ContextMenuItem>
    </ContextMenuContent>
  )
}
