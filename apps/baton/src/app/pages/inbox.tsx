import { CheckIcon, ClockIcon, EnvelopeSimpleOpenIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { SplitInbox } from '@/components/blocks/split-inbox'
import { EmptyInboxArt } from '@/components/illustrations/empty-inbox'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useHotkeys } from '@/hooks/use-hotkeys'
import { editNotices, firstName, isWaiting, useData } from '../../data/store'
import { shortDate, span } from '../../data/time'
import type { Notice } from '../../data/types'
import { Baton, Tip } from '../bits'
import { Header } from '../header'
import { IssueDetail } from '../issue-page'
import { ask, setUi } from '../ui'

/** Several things that happened to one issue are one row. The newest speaks for them. */
function bundle(notices: Notice[]) {
  const found = new Map<string, Notice[]>()
  for (const n of [...notices].sort((a, b) => b.at - a.at))
    found.set(n.issue, [...(found.get(n.issue) ?? []), n])
  return [...found.values()]
}

export function Inbox() {
  const data = useData()
  const [later, setLater] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const sleeping = data.notices.filter((n) => !n.done && !isWaiting(n))
  const rows = bundle(later ? sleeping : data.notices.filter(isWaiting))
  const at = rows.findIndex((r) => r[0]?.issue === picked)
  const now = rows[at]
  const ids = now?.map((n) => n.id) ?? []
  const unread = data.notices.filter((n) => isWaiting(n) && !n.read).length

  useEffect(() => setUi({ active: picked, selected: [] }), [picked])
  const open = (issue: string) => {
    setPicked(issue)
    const fresh = rows.find((r) => r[0]?.issue === issue)?.filter((n) => !n.read)
    if (fresh?.length)
      editNotices(
        fresh.map((n) => n.id),
        { read: true },
      )
  }
  /** After one is gone the next one opens, so an inbox can be emptied with a single key. */
  const after = (run: () => void) => {
    const next = rows[at + 1]?.[0] ?? rows[at - 1]?.[0]
    run()
    if (next) open(next.issue)
    else setPicked(null)
  }
  const finish = () =>
    ids.length && after(() => editNotices(ids, { done: true, read: true }, 'Out of the inbox'))
  const sleep = (anchor: Element | null = null) => ids.length && ask('snooze', ids, anchor)
  useHotkeys([
    { keys: 'e', label: 'Done with it', group: 'Inbox', disabled: !ids.length, run: finish },
    { keys: 'h', label: 'Show it again later', group: 'Inbox', disabled: !ids.length, run: () => sleep() },
    {
      keys: 'u',
      label: 'Mark as unread',
      group: 'Inbox',
      disabled: !ids.length,
      run: () => editNotices(ids, { read: false }),
    },
    {
      keys: 'shift+e',
      label: 'Done with everything that is read',
      group: 'Inbox',
      run: () => {
        const read = data.notices.filter((n) => isWaiting(n) && n.read).map((n) => n.id)
        if (read.length) editNotices(read, { done: true }, `${read.length} out of the inbox`)
      },
    },
    {
      keys: 'j',
      label: 'Next message',
      group: 'Inbox',
      run: () => rows[at + 1]?.[0] && open(rows[at + 1]?.[0]?.issue as string),
    },
    {
      keys: 'k',
      label: 'Message before',
      group: 'Inbox',
      run: () => rows[at - 1]?.[0] && open(rows[at - 1]?.[0]?.issue as string),
    },
  ])

  return (
    <>
      <Header title="Inbox" tabs={[{ label: 'Now', href: '/inbox', active: !later, count: unread }]}>
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={later}
          className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
          onClick={() => {
            setLater(!later)
            setPicked(null)
          }}
        >
          <ClockIcon /> Later {sleeping.length > 0 && bundle(sleeping).length}
        </Button>
      </Header>
      <SplitInbox
        label="Messages"
        selected={picked}
        onSelect={open}
        items={rows.map((r) => {
          const n = r[0] as Notice
          return {
            id: n.issue,
            from: data.issues[n.issue]?.title ?? n.issue,
            title: `${firstName(n.who)} ${n.kind === 'comment' ? 'wrote' : n.text}`,
            preview: n.kind === 'comment' ? n.text : r.length > 1 ? `and ${r.length - 1} more` : undefined,
            time: later && n.snoozed ? shortDate(n.snoozed) : span(Date.now() - n.at),
            unread: r.some((x) => !x.read),
            media: <Baton who={n.who} className="mt-0.5 h-5" />,
          }
        })}
        empty={
          <Empty>
            <EmptyMedia>
              <EmptyInboxArt />
            </EmptyMedia>
            <EmptyTitle>{later ? 'Nothing is waiting for later' : 'You have read everything'}</EmptyTitle>
            <EmptyDescription>
              {later
                ? 'H puts a message away until a day you choose.'
                : 'What people pass to you or write to you comes here.'}
            </EmptyDescription>
          </Empty>
        }
        placeholder="Choose a message. J and K move through them, E is done, H is later."
        detail={
          now?.[0] && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex min-h-12 shrink-0 items-center gap-1 border-b px-4 text-sm @max-3xl:hidden">
                <span className="mr-auto font-medium tabular-nums">{now[0].issue}</span>
                <Tip text="Unread again" keys="U">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Mark as unread"
                    onClick={() => editNotices(ids, { read: false })}
                  >
                    <EnvelopeSimpleOpenIcon />
                  </Button>
                </Tip>
                <Tip text="Show it again later" keys="H">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-ask="snooze"
                    onClick={(event) => sleep(event.currentTarget)}
                  >
                    <ClockIcon /> Later
                  </Button>
                </Tip>
                <Tip text="Done with it" keys="E">
                  <Button variant="outline" size="sm" onClick={finish}>
                    <CheckIcon /> Done
                  </Button>
                </Tip>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto max-w-3xl">
                  <IssueDetail key={now[0].issue} id={now[0].issue} narrow />
                </div>
              </div>
            </div>
          )
        }
      />
    </>
  )
}
