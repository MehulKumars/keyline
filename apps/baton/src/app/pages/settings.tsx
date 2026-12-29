import { DownloadSimpleIcon, TrashIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { useParams } from 'react-router'
import { SettingsRow, SettingsSection } from '@/components/blocks/settings-section'
import { Button } from '@/components/ui/button'
import { InlineEdit } from '@/components/ui/inline-edit'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import { toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { type ThemeMode, useTheme } from '@/hooks/use-theme'
import { downloadText, parseCsv, toCsv } from '@/lib/csv'
import {
  addLabel,
  bring,
  type Draft,
  holder,
  label,
  PRIORITY_NAMES,
  person,
  project,
  removeLabel,
  renameLabel,
  STATUSES,
  setLongHold,
  setMe,
  setStatusName,
  startAgain,
  statusName,
  team,
  useData,
} from '../../data/store'
import type { Priority, StatusId } from '../../data/types'
import { Baton, StatusIcon, Who } from '../bits'
import { Header } from '../header'

const COLUMNS = [
  'Number',
  'Title',
  'Team',
  'Status',
  'Priority',
  'Has it',
  'Labels',
  'Project',
  'Points',
  'Due',
  'Written',
  'Description',
]

const MEANS: Record<StatusId, string> = {
  triage: 'Came in from outside. Nobody has said yes yet.',
  backlog: 'Worth doing, not now.',
  todo: 'Agreed, and not begun.',
  doing: 'Someone works on it.',
  review: 'Finished by one, looked at by another.',
  done: 'Counts as finished.',
  canceled: 'Will not be done. Counts for nothing.',
}

export function Settings() {
  const { tab = 'you' } = useParams()
  const tabs = [
    ['you', 'You'],
    ['work', 'Work'],
    ['people', 'People'],
    ['data', 'In and out'],
  ] as const
  return (
    <>
      <Header
        title="Settings"
        tabs={tabs.map(([id, name]) => ({ label: name, href: `/settings/${id}`, active: id === tab }))}
      />
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area has to be reachable by keyboard */}
      <section
        aria-label="Settings"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto -outline-offset-2"
      >
        <div className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-8 sm:px-6">
          {tab === 'work' ? (
            <Work />
          ) : tab === 'people' ? (
            <People />
          ) : tab === 'data' ? (
            <InAndOut />
          ) : (
            <You />
          )}
        </div>
      </section>
    </>
  )
}

function You() {
  const data = useData()
  const { mode, setMode } = useTheme()
  return (
    <>
      <SettingsSection title="Looks" description="Only for this browser.">
        <SettingsRow label="Light or dark">
          <ToggleGroup
            variant="segmented"
            aria-label="Light or dark"
            value={[mode]}
            onValueChange={([next]) => next && setMode(next as ThemeMode)}
          >
            <ToggleGroupItem value="system">As the computer</ToggleGroupItem>
            <ToggleGroupItem value="light">Light</ToggleGroupItem>
            <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
          </ToggleGroup>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection
        title="Who you are"
        description="This is a sample team. Sit in another chair and see what they have in hand."
      >
        <ul className="grid gap-1 sm:grid-cols-2">
          {data.people.map((p) => (
            <li key={p.id}>
              <Button
                variant={p.id === data.me ? 'secondary' : 'ghost'}
                aria-pressed={p.id === data.me}
                className="h-auto w-full justify-start py-2"
                onClick={() => setMe(p.id)}
              >
                <Baton who={p.id} className="h-7" />
                <span className="grid text-left leading-tight">
                  {p.name}
                  <span className="font-normal text-muted-foreground text-xs">{p.role}</span>
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </>
  )
}

function Work() {
  const data = useData()
  const [name, setName] = useState('')
  const used = (id: string) => Object.values(data.issues).filter((i) => i.labels.includes(id)).length
  return (
    <>
      <SettingsSection
        title="Status names"
        description="Call them what your team calls them. What they mean stays the same, so charts keep working."
      >
        <ul className="divide-y divide-border">
          {STATUSES.map((s) => (
            <li key={s} className="flex items-center gap-3 py-1.5 text-sm">
              <StatusIcon status={s} />
              <span className="w-32">
                <InlineEdit
                  label={`Name of ${statusName(s)}`}
                  value={statusName(s)}
                  onValueChange={(next) => setStatusName(s, next)}
                />
              </span>
              <span className="min-w-0 flex-1 text-muted-foreground">{MEANS[s]}</span>
            </li>
          ))}
        </ul>
      </SettingsSection>
      <SettingsSection title="Holding" description="When does the time next to a name turn bold?">
        <SettingsRow label="Days with one person">
          <NumberField
            aria-label="Days with one person"
            min={1}
            max={60}
            value={data.longHold}
            onValueChange={(next) => next && setLongHold(next)}
            className="w-28"
          />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title="Labels" description="Few and plain. A label nobody filters by can go.">
        <ul className="divide-y divide-border">
          {data.labels.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-1.5 text-sm">
              <span className="min-w-0 flex-1">
                <InlineEdit
                  label={`Label ${l.name}`}
                  value={l.name}
                  onValueChange={(next) => renameLabel(l.id, next)}
                />
              </span>
              <span className="text-muted-foreground tabular-nums">{used(l.id)} issues</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${l.name}`}
                onClick={() => removeLabel(l.id)}
              >
                <TrashIcon />
              </Button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim()) return
            addLabel(name.trim())
            setName('')
          }}
        >
          <Input
            aria-label="New label"
            placeholder="New label"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={!name.trim()}>
            Add
          </Button>
        </form>
      </SettingsSection>
    </>
  )
}

function People() {
  const data = useData()
  return data.teams.map((t) => (
    <SettingsSection key={t.id} title={t.name} description={t.about}>
      <ul className="divide-y divide-border text-sm">
        {t.members.map((id) => {
          const p = person(id)
          const has = Object.values(data.issues).filter(
            (i) => i.team === t.id && holder(i) === id && !i.closed,
          ).length
          return (
            <li key={id} className="flex items-center gap-3 py-2.5">
              <Baton who={id} className="h-7" />
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{p?.name}</span>
                <span className="truncate text-muted-foreground">{p?.email}</span>
              </span>
              <span className="text-muted-foreground max-sm:hidden">{p?.role}</span>
              <span className="w-16 text-right text-muted-foreground tabular-nums">{has} open</span>
            </li>
          )
        })}
      </ul>
    </SettingsSection>
  ))
}

function InAndOut() {
  const data = useData()
  const file = useRef<HTMLInputElement>(null)
  const [found, setFound] = useState<{ name: string; rows: Draft[]; left: number } | null>(null)
  const day = (at: number | undefined) => (at ? new Date(at).toLocaleDateString('sv-SE') : '')
  const write = () => {
    const rows = Object.values(data.issues).map((i) => [
      i.id,
      i.title,
      team(i.team)?.name ?? '',
      statusName(i.status),
      PRIORITY_NAMES[i.priority],
      person(holder(i))?.name ?? '',
      i.labels.map((l) => label(l)?.name).join(', '),
      project(i.project)?.name ?? '',
      String(i.estimate ?? ''),
      day(i.due),
      day(i.created),
      i.body,
    ])
    downloadText('baton-issues.csv', toCsv(COLUMNS, rows, { safe: true }))
    toast.success(`${rows.length} issues written to a file`)
  }
  const readFile = async (chosen: File) => {
    const { headers, rows } = parseCsv(await chosen.text())
    // The words that other trackers use for the same columns.
    const find = (...names: string[]) => headers.findIndex((h) => names.includes(h.trim().toLowerCase()))
    const at = {
      title: find('title', 'summary', 'name', 'issue'),
      body: find('description', 'body', 'details'),
      status: find('status', 'state'),
      priority: find('priority'),
      holder: find('has it', 'assignee', 'assigned to', 'owner'),
      team: find('team'),
      points: find('points', 'estimate', 'story points', 'size'),
    }
    const word = (row: string[], i: number) => (i < 0 ? '' : (row[i] ?? '').trim())
    const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
    const drafts = rows
      .filter((row) => word(row, at.title))
      .map((row): Draft => {
        const status = word(row, at.status).toLowerCase()
        const priority = PRIORITY_NAMES.findIndex((p) => same(p, word(row, at.priority)))
        return {
          title: word(row, at.title),
          body: word(row, at.body),
          team:
            data.teams.find((t) => same(t.name, word(row, at.team)) || same(t.key, word(row, at.team)))?.id ??
            'bok',
          status:
            STATUSES.find((s) => same(statusName(s), status)) ??
            (/done|closed|complete/.test(status)
              ? 'done'
              : /cancel|won/.test(status)
                ? 'canceled'
                : /progress|doing/.test(status)
                  ? 'doing'
                  : /review/.test(status)
                    ? 'review'
                    : /backlog/.test(status)
                      ? 'backlog'
                      : 'todo'),
          priority: Math.max(0, priority) as Priority,
          holder: data.people.find((p) => same(p.name, word(row, at.holder)))?.id ?? null,
          estimate: Number(word(row, at.points)) || undefined,
        }
      })
    if (at.title < 0)
      return toast.error('No column with titles', {
        description: 'One of the columns has to be called Title, Summary or Name.',
      })
    setFound({ name: chosen.name, rows: drafts, left: rows.length - drafts.length })
  }
  return (
    <>
      <SettingsSection
        title="Bring issues in"
        description="A CSV file from another tracker. Title is enough. Status, priority, assignee, team and points are read when they are there."
      >
        <input
          ref={file}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          aria-label="CSV file"
          onChange={(event) => {
            const chosen = event.target.files?.[0]
            event.target.value = ''
            if (chosen) readFile(chosen)
          }}
        />
        {found ? (
          <div className="grid gap-3 text-sm">
            <p>
              {found.rows.length} issues in {found.name}
              {found.left > 0 && `, ${found.left} rows without a title are left out`}.
            </p>
            <ul className="divide-y divide-border border-y">
              {found.rows.slice(0, 5).map((r, n) => (
                <li key={n} className="flex items-center gap-3 py-2">
                  <StatusIcon status={r.status ?? 'todo'} />
                  <span className="min-w-0 flex-1 truncate">{r.title}</span>
                  <Who who={r.holder} />
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  bring(found.rows)
                  setFound(null)
                }}
              >
                Bring them in
              </Button>
              <Button variant="ghost" onClick={() => setFound(null)}>
                Another file
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="justify-self-start" onClick={() => file.current?.click()}>
            <UploadSimpleIcon /> Choose a file
          </Button>
        )}
      </SettingsSection>
      <SettingsSection
        title="Take everything with you"
        description="All issues of all teams as a CSV file that any spreadsheet can open."
      >
        <Button variant="outline" className="justify-self-start" onClick={write}>
          <DownloadSimpleIcon /> Save as CSV
        </Button>
      </SettingsSection>
      <SettingsSection
        title="Start again"
        description="Puts back the sample work. What you changed in this browser is lost."
      >
        <Button
          variant="destructive"
          className="justify-self-start"
          onClick={() => {
            startAgain()
            toast('The sample work is back')
          }}
        >
          Start again
        </Button>
      </SettingsSection>
    </>
  )
}
