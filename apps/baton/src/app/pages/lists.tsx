import { HandIcon, RowsIcon, StackIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { AppLink } from '@/lib/app-link'
import { holder, isOpen, removeView, team, useData } from '../../data/store'
import { IssueView } from '../issue-view'

export function NotThere({ what = 'page' }: { what?: string }) {
  return (
    <Empty className="my-auto">
      <EmptyTitle as="h1">This {what} is not here</EmptyTitle>
      <EmptyDescription>It was deleted, or the address has a typing mistake in it.</EmptyDescription>
      <EmptyActions>
        <Button
          variant="outline"
          nativeButton={false}
          render={<AppLink href="/mine">See what you have in hand</AppLink>}
        />
      </EmptyActions>
    </Empty>
  )
}

export function TeamIssues() {
  const { team: key = 'bok', tab = 'active' } = useParams()
  const data = useData()
  const t = team(key)
  if (!t) return <NotThere what="team" />
  const all = Object.values(data.issues).filter((i) => i.team === t.id && i.status !== 'triage')
  const items = tab === 'all' ? all : all.filter((i) => (tab === 'backlog') === (i.status === 'backlog'))
  const path = `/team/${t.id}/${tab}`
  const tabs = [
    ['active', 'Active'],
    ['backlog', 'Backlog'],
    ['all', 'All'],
  ] as const
  return (
    <IssueView
      key={path}
      path={path}
      teamId={t.id}
      items={items}
      base={tab === 'all' ? { closed: 'all' } : tab === 'backlog' ? { group: 'project' } : {}}
      start={{ team: t.id, status: tab === 'backlog' ? 'backlog' : undefined }}
      header={{
        title: t.name,
        icon: <RowsIcon />,
        keep: { path, label: `${t.name}, ${tab}` },
        tabs: tabs.map(([id, label]) => ({ label, href: `/team/${t.id}/${id}`, active: id === tab })),
      }}
    />
  )
}

/** What you have now, what you had and passed on, and what you wrote down. */
export function Mine() {
  const { tab = 'now' } = useParams()
  const data = useData()
  const all = Object.values(data.issues)
  const sets = {
    now: all.filter((i) => holder(i) === data.me),
    passed: all.filter((i) => holder(i) !== data.me && i.holds.some((h) => h.who === data.me)),
    written: all.filter((i) => i.creator === data.me),
    followed: all.filter((i) => i.watchers.includes(data.me)),
  }
  const names = { now: 'In my hands', passed: 'Passed on', written: 'Written by me', followed: 'Followed' }
  const at = tab in sets ? (tab as keyof typeof sets) : 'now'
  return (
    <IssueView
      key={at}
      path={`/mine/${at}`}
      items={sets[at]}
      base={{ order: at === 'now' ? 'priority' : 'updated', closed: at === 'now' ? 'none' : 'week' }}
      start={{ holder: data.me }}
      header={{
        title: 'My work',
        icon: <HandIcon />,
        tabs: (Object.keys(sets) as (keyof typeof sets)[]).map((id) => ({
          label: names[id],
          href: id === 'now' ? '/mine' : `/mine/${id}`,
          active: id === at,
          count:
            id === 'now' ? sets.now.filter((i) => isOpen(i) && i.status !== 'backlog').length : undefined,
        })),
      }}
      empty={
        <Empty className="my-auto">
          <EmptyTitle>Your hands are free</EmptyTitle>
          <EmptyDescription>
            What someone passes to you shows up here. Or take something from your team.
          </EmptyDescription>
          <EmptyActions>
            <Button
              variant="outline"
              nativeButton={false}
              render={<AppLink href="/team/bok/active">Look at Booking</AppLink>}
            />
          </EmptyActions>
        </Empty>
      }
    />
  )
}

export function ViewPage() {
  const { id } = useParams()
  const data = useData()
  const view = data.views.find((v) => v.id === id)
  if (!view) return <NotThere what="view" />
  return (
    <IssueView
      key={view.id}
      path={`/view/${view.id}`}
      items={Object.values(data.issues)}
      rules={view.rules}
      base={view.display}
      teamId={view.team}
      header={{ title: view.name, icon: <StackIcon />, keep: { path: `/view/${view.id}`, label: view.name } }}
      above={
        <div className="flex items-center gap-3 border-b px-4 py-2 text-muted-foreground text-sm">
          <p className="min-w-0 flex-1">
            {view.about ?? 'Filters and display of this view are the same for everyone.'}
          </p>
          <Button variant="ghost" size="sm" onClick={() => removeView(view.id)}>
            Delete view
          </Button>
        </div>
      }
    />
  )
}
