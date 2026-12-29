import { CaretRightIcon, CubeIcon, RepeatIcon, TagIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Picker, type PickerOption } from '@/components/ui/picker'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
  addLabel,
  create,
  type Draft,
  issue,
  label,
  PRIORITY_NAMES,
  project,
  statusName,
  team,
  useData,
} from '../data/store'
import type { Priority, StatusId } from '../data/types'
import { PriorityIcon, StatusIcon, Who } from './bits'
import {
  cycleOptions,
  estimateOptions,
  labelOptions,
  peopleOptions,
  priorityOptions,
  projectOptions,
  statusOptions,
} from './options'
import { setUi, useUi } from './ui'

export function CreateDialog() {
  const creating = useUi((ui) => ui.creating)
  return (
    <Dialog open={!!creating} onOpenChange={(open) => !open && setUi({ creating: null })}>
      <DialogContent className="max-w-2xl gap-0 self-start p-0 sm:mt-[10dvh]" showClose={false}>
        {creating && <Form start={creating as Partial<Draft>} />}
      </DialogContent>
    </Dialog>
  )
}

const KEY = 'baton-draft'
/** What was typed before the window was closed by accident. */
const left = (): Partial<Draft> => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}
const keep = (draft: Partial<Draft> | null) => {
  try {
    if (draft?.title || draft?.body)
      sessionStorage.setItem(KEY, JSON.stringify({ title: draft.title, body: draft.body }))
    else sessionStorage.removeItem(KEY)
  } catch {}
}

function Form({ start }: { start: Partial<Draft> }) {
  const data = useData()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<Draft>(() => {
    const { title = '', body = '' } = left()
    return {
      team: data.teams.find((t) => t.members.includes(data.me))?.id ?? 'bok',
      priority: 0,
      labels: [],
      title,
      body,
      ...Object.fromEntries(Object.entries(start).filter(([, v]) => v !== undefined)),
      status: start.status === 'triage' || !start.status ? 'todo' : start.status,
    }
  })
  const [more, setMore] = useState(false)
  const set = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    keep(next)
  }
  const send = () => {
    if (!draft.title.trim()) return
    const id = create(draft)
    keep(null)
    if (more) return setDraft({ ...draft, title: '', body: '' })
    setUi({ creating: null })
    // From an empty page someone wants to see what they made. From a list it is there already.
    if (location.hash.startsWith('#/issue/')) navigate(`/issue/${id}`)
  }
  const t = team(draft.team)
  const parent = issue(draft.parent)
  const pick = (
    items: PickerOption[],
    value: string,
    change: (value: string) => void,
    name: string,
    show: ReactNode,
  ) => (
    <Picker
      items={items}
      value={value}
      onValueChange={change}
      placeholder={name}
      trigger={
        <Button variant="outline" size="sm" className="max-w-52 font-normal">
          {show}
        </Button>
      }
    />
  )
  const quiet = (text: string) => <span className="text-muted-foreground">{text}</span>
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
        event.preventDefault()
        send()
      }}
    >
      <div className="flex items-center gap-1.5 px-4 pt-3.5 text-sm">
        <DialogTitle className="sr-only">New issue</DialogTitle>
        {pick(
          data.teams.map((x) => ({ value: x.id, label: x.name, hint: x.key })),
          draft.team,
          (id) => set({ team: id }),
          'Which team?',
          t?.name,
        )}
        <CaretRightIcon aria-hidden weight="bold" className="size-3 text-muted-foreground" />
        <span aria-hidden>New issue</span>
        {parent && <span className="min-w-0 truncate text-muted-foreground">Part of {parent.title}</span>}
      </div>
      <Textarea
        autoFocus
        aria-label="Title"
        placeholder="What has to be done?"
        rows={1}
        value={draft.title}
        onChange={(event) => set({ title: event.target.value.replace(/\n/g, ' ') })}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.metaKey || event.ctrlKey) return
          event.preventDefault()
          event.currentTarget.form?.querySelector<HTMLTextAreaElement>('[name=body]')?.focus()
        }}
        className="field-sizing-content min-h-0 resize-none border-0 px-4 pt-3 pb-1 font-semibold text-lg shadow-none focus-visible:outline-none"
      />
      <Textarea
        name="body"
        aria-label="Description"
        placeholder="What someone needs to know who has never heard of it"
        value={draft.body}
        onChange={(event) => set({ body: event.target.value })}
        className="field-sizing-content max-h-[40dvh] min-h-24 resize-none border-0 px-4 py-2 shadow-none focus-visible:outline-none"
      />
      <div className="flex flex-wrap gap-1.5 px-4 pb-4">
        {pick(
          statusOptions(),
          draft.status ?? 'todo',
          (v) => set({ status: v as StatusId }),
          'Status',
          <>
            <StatusIcon status={draft.status ?? 'todo'} className="size-3.5" />{' '}
            {statusName(draft.status ?? 'todo')}
          </>,
        )}
        {pick(
          peopleOptions(draft.team),
          draft.holder ?? '',
          (v) => set({ holder: v || null }),
          'Who takes it first?',
          <Who who={draft.holder} you={data.me} />,
        )}
        {pick(
          priorityOptions(),
          String(draft.priority ?? 0),
          (v) => set({ priority: Number(v) as Priority }),
          'Priority',
          <>
            <PriorityIcon priority={draft.priority ?? 0} className="size-3.5" />
            {draft.priority ? PRIORITY_NAMES[draft.priority] : quiet('Priority')}
          </>,
        )}
        <Picker
          multiple
          items={labelOptions()}
          value={draft.labels ?? []}
          onValueChange={(labels) => set({ labels })}
          onCreate={(name) => set({ labels: [...(draft.labels ?? []), addLabel(name)] })}
          placeholder="Labels"
          trigger={
            <Button variant="outline" size="sm" className="max-w-52 font-normal">
              <TagIcon />
              <span className="truncate">
                {draft.labels?.map((l) => label(l)?.name).join(', ') || quiet('Labels')}
              </span>
            </Button>
          }
        />
        {pick(
          projectOptions(),
          draft.project ?? '',
          (v) => set({ project: v || undefined }),
          'Project',
          <>
            <CubeIcon />
            <span className="truncate">{project(draft.project)?.name ?? quiet('Project')}</span>
          </>,
        )}
        {pick(
          cycleOptions(),
          String(draft.cycle ?? ''),
          (v) => set({ cycle: v ? Number(v) : undefined }),
          'Cycle',
          <>
            <RepeatIcon />
            {draft.cycle ? `Cycle ${draft.cycle}` : quiet('Cycle')}
          </>,
        )}
        {pick(
          estimateOptions(),
          String(draft.estimate ?? ''),
          (v) => set({ estimate: v ? Number(v) : undefined }),
          'Size',
          draft.estimate ? `${draft.estimate} ${draft.estimate === 1 ? 'point' : 'points'}` : quiet('Size'),
        )}
      </div>
      <div className="flex items-center gap-3 border-t px-4 py-3">
        {/* biome-ignore lint/a11y/noLabelWithoutControl: the switch inside is the control */}
        <label className="mr-auto flex cursor-pointer items-center gap-2 text-muted-foreground text-sm">
          <Switch checked={more} onCheckedChange={setMore} /> Write another one after it
        </label>
        <Button variant="ghost" onClick={() => setUi({ creating: null })}>
          Cancel
        </Button>
        <Button type="submit" disabled={!draft.title.trim()}>
          Create
        </Button>
      </div>
    </form>
  )
}
