import {
  ArrowsMergeIcon,
  CheckIcon,
  EnvelopeSimpleIcon,
  LifebuoyIcon,
  SirenIcon,
  XIcon,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { SplitInbox } from '@/components/blocks/split-inbox'
import { AllDoneArt } from '@/components/illustrations/all-done'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useHotkeys } from '@/hooks/use-hotkeys'
import { firstName, setStatus, team, useData } from '../../data/store'
import { span } from '../../data/time'
import { Tip } from '../bits'
import { Header } from '../header'
import { IssueDetail } from '../issue-page'
import { ask, setUi } from '../ui'
import { NotThere } from './lists'

const FROM = { support: <LifebuoyIcon />, alarm: <SirenIcon />, email: <EnvelopeSimpleIcon /> }

/** What came in from outside and is not work yet. Someone reads each one and says yes, no or "we have that". */
export function Triage() {
  const { team: key } = useParams()
  const data = useData()
  const t = team(key)
  const [picked, setPicked] = useState<string | null>(null)
  const rows = Object.values(data.issues)
    .filter((i) => i.team === t?.id && i.status === 'triage')
    .sort((a, b) => a.created - b.created)
  const at = rows.findIndex((i) => i.id === picked)
  const now = rows[at] ?? null
  // biome-ignore lint/correctness/useExhaustiveDependencies: opens the oldest one of another team
  useEffect(() => setPicked(rows[0]?.id ?? null), [t?.id])
  useEffect(() => setUi({ active: now?.id ?? null, selected: [] }), [now?.id])
  if (!t) return <NotThere what="team" />

  const move = (by: number) => rows[at + by] && setPicked(rows[at + by]?.id ?? null)
  const settle = (status: 'todo' | 'canceled') => {
    if (!now) return
    const next = rows[at + 1] ?? rows[at - 1]
    setStatus([now.id], status)
    setPicked(next?.id ?? null)
  }
  const copyOf = (anchor: Element | null = null) => now && ask('duplicate', [now.id], anchor)
  const off = !now
  useHotkeys([
    { keys: '1', label: 'Take it in', group: 'New work', disabled: off, run: () => settle('todo') },
    { keys: '2', label: 'Say no', group: 'New work', disabled: off, run: () => settle('canceled') },
    { keys: '3', label: 'It is a copy of another', group: 'New work', disabled: off, run: () => copyOf() },
    { keys: 'j', label: 'Next one', group: 'New work', run: () => move(1) },
    { keys: 'k', label: 'One before', group: 'New work', run: () => move(-1) },
  ])
  return (
    <>
      <Header title={`New in ${t.name}`} />
      <SplitInbox
        label="New work"
        selected={now?.id ?? null}
        onSelect={setPicked}
        items={rows.map((i) => ({
          id: i.id,
          from: i.title,
          title: i.source?.name ?? `Written by ${firstName(i.creator)}`,
          time: span(Date.now() - i.created),
          media: (
            <span className="text-muted-foreground [&_svg]:size-4">
              {i.source ? FROM[i.source.kind] : <EnvelopeSimpleIcon />}
            </span>
          ),
        }))}
        empty={
          <Empty>
            <EmptyMedia>
              <AllDoneArt />
            </EmptyMedia>
            <EmptyTitle>Everything has been looked at</EmptyTitle>
            <EmptyDescription>
              What support, alarms and emails bring to {t.name} waits here first.
            </EmptyDescription>
          </Empty>
        }
        detail={
          now && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-1.5 border-b px-4 py-1.5">
                <span className="mr-auto font-medium text-sm tabular-nums">{now.id}</span>
                <Tip text="We have that already" keys="3">
                  <Button variant="ghost" size="sm" onClick={(event) => copyOf(event.currentTarget)}>
                    <ArrowsMergeIcon /> Copy of
                  </Button>
                </Tip>
                <Tip text="Say no" keys="2">
                  <Button variant="outline" size="sm" onClick={() => settle('canceled')}>
                    <XIcon /> Drop
                  </Button>
                </Tip>
                <Tip text="Take it in" keys="1">
                  <Button size="sm" onClick={() => settle('todo')}>
                    <CheckIcon /> Take it in
                  </Button>
                </Tip>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto max-w-3xl">
                  <IssueDetail key={now.id} id={now.id} narrow />
                </div>
              </div>
            </div>
          )
        }
      />
    </>
  )
}
