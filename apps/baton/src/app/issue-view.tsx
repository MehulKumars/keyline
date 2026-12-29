import { PlusIcon, SidebarIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useState } from 'react'
import { FilterBuilder } from '@/components/blocks/filter-builder'
import { NoResultsArt } from '@/components/illustrations/no-results'
import { NothingYetArt } from '@/components/illustrations/nothing-yet'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useHotkeys } from '@/hooks/use-hotkeys'
import type { Group } from '../data/select'
import { group, pick } from '../data/select'
import { DEFAULT_DISPLAY, forgetPage, setPage, useData } from '../data/store'
import type { Display, Issue, Rule } from '../data/types'
import { Tip } from './bits'
import { DisplayMenu } from './display-menu'
import { Header } from './header'
import { Issues, patchFor } from './issue-list'
import { Peek } from './issue-page'
import { filterFields } from './options'
import { SaveView } from './save-view'
import { setUi, useUi } from './ui'

export interface IssueViewProps {
  /** The address, under which display and filters are remembered. */
  path: string
  header: Omit<React.ComponentProps<typeof Header>, 'children'>
  items: Issue[]
  base?: Partial<Display>
  rules?: Rule[]
  teamId?: string
  /** What a new issue made on this page starts with. */
  start?: Record<string, unknown>
  /** Between the header and the rows. */
  above?: ReactNode
  /** When there is nothing at all here, filters or not. */
  empty?: ReactNode
}

/** A page of issues: header, filters, display options, rows or board, and the panel beside it. */
export function IssueView({
  path,
  header,
  items,
  base,
  rules: given = [],
  teamId,
  start,
  above,
  empty,
}: IssueViewProps) {
  const data = useData()
  const peek = useUi((ui) => ui.peek)
  const [adding, setAdding] = useState(false)
  const from = { display: { ...DEFAULT_DISPLAY, ...base }, rules: given }
  const page = data.pages[path] ?? from
  const { display, rules } = page
  const same = JSON.stringify(page) === JSON.stringify(from)
  const found = pick(items, rules, display)
  const groups = group(found, display, teamId)

  // A new page starts with nothing selected.
  // biome-ignore lint/correctness/useExhaustiveDependencies: path is the page
  useEffect(() => setUi({ selected: [], active: null }), [path])

  const change = (next: Partial<Display>) => setPage(path, { display: { ...display, ...next } }, from)
  const setRules = (next: Rule[]) => setPage(path, { rules: next }, from)
  const add = (g?: Group) => {
    const { who, ...patch } = g ? patchFor(display.group, g.id) : ({} as ReturnType<typeof patchFor>)
    setUi({ creating: { team: teamId, ...start, ...patch, ...(who !== undefined && { holder: who }) } })
  }
  useHotkeys([
    { keys: 'f', label: 'Add a filter', group: 'Lists', run: () => setAdding(true) },
    {
      keys: 'shift+f',
      label: 'Remove all filters',
      group: 'Lists',
      disabled: !rules.length,
      run: () => setRules([]),
    },
    { keys: 'i', label: 'Show the issue beside the list', group: 'Lists', run: () => setUi({ peek: !peek }) },
  ])

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <Header {...header}>
          <DisplayMenu
            value={display}
            onChange={change}
            onReset={same ? undefined : () => forgetPage(path)}
          />
          <Tip text="Issue beside the list" keys="I">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Show the issue beside the list"
              aria-pressed={peek}
              className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground max-lg:hidden"
              onClick={() => setUi({ peek: !peek })}
            >
              <SidebarIcon className="-scale-x-100" />
            </Button>
          </Tip>
          <Tip text="New issue" keys="C">
            <Button variant="ghost" size="icon-sm" aria-label="New issue" onClick={() => add()}>
              <PlusIcon />
            </Button>
          </Tip>
        </Header>
        {above}
        <div className="flex min-h-10 items-center border-b px-2 py-1 sm:px-3">
          <FilterBuilder
            fields={filterFields(teamId)}
            value={rules}
            onValueChange={setRules}
            open={adding}
            onOpenChange={setAdding}
            className="flex-1"
            actions={!same && <SaveView rules={rules} display={display} teamId={teamId} />}
          />
          <span role="status" className="shrink-0 pl-2 text-muted-foreground text-sm tabular-nums">
            {found.length} {found.length === 1 ? 'issue' : 'issues'}
          </span>
        </div>
        <Issues
          label={typeof header.title === 'string' ? header.title : 'Issues'}
          groups={groups}
          display={display}
          onAdd={add}
          empty={
            items.length === 0 && empty ? (
              empty
            ) : rules.length ? (
              <Empty className="my-auto">
                <EmptyMedia>
                  <NoResultsArt />
                </EmptyMedia>
                <EmptyTitle>No issue fits these filters</EmptyTitle>
                <EmptyDescription>{items.length} are hidden by them.</EmptyDescription>
                <EmptyActions>
                  <Button variant="outline" onClick={() => setRules([])}>
                    Remove the filters
                  </Button>
                </EmptyActions>
              </Empty>
            ) : (
              <Empty className="my-auto">
                <EmptyMedia>
                  <NothingYetArt />
                </EmptyMedia>
                <EmptyTitle>Nothing here</EmptyTitle>
                <EmptyDescription>
                  {items.length
                    ? 'Everything is finished. Display can show finished work.'
                    : 'Write down the first thing that has to be done.'}
                </EmptyDescription>
                <EmptyActions>
                  <Button variant="outline" onClick={() => add()}>
                    New issue
                  </Button>
                </EmptyActions>
              </Empty>
            )
          }
        />
      </div>
      {peek && <Peek />}
    </div>
  )
}
