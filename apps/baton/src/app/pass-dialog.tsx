import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { holder, isOpen, issue, pass, team, useData } from '../data/store'
import { Baton } from './bits'
import { setUi, useUi } from './ui'

/** Passing something on with a word about what is left. The people of the team stand first. */
export function PassDialog() {
  const passing = useUi((ui) => ui.passing)
  const close = () => setUi({ passing: null })
  return (
    <Dialog open={!!passing} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-lg">{passing && <Form ids={passing} close={close} />}</DialogContent>
    </Dialog>
  )
}

function Form({ ids, close }: { ids: string[]; close: () => void }) {
  const data = useData()
  const first = issue(ids[0])
  const now = first ? holder(first) : null
  const inTeam = (id: string) => !!team(first?.team)?.members.includes(id)
  const people = data.people
    .filter((p) => ids.length > 1 || p.id !== now)
    .sort((a, b) => Number(inTeam(b.id)) - Number(inTeam(a.id)))
  const [who, setWho] = useState('')
  const [note, setNote] = useState('')
  const load = (id: string) =>
    Object.values(data.issues).filter((i) => holder(i) === id && isOpen(i) && i.status !== 'backlog').length
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (!who) return
        pass(ids, who, note.trim() || undefined)
        close()
      }}
    >
      <DialogHeader>
        <DialogTitle>Pass it on</DialogTitle>
        <DialogDescription>
          {ids.length > 1 ? `${ids.length} issues` : `${first?.id}, ${first?.title}`}
        </DialogDescription>
      </DialogHeader>
      <RadioGroup
        aria-label="To whom"
        value={who}
        onValueChange={(next) => setWho(String(next))}
        className="grid grid-cols-1 gap-1 sm:grid-cols-2"
      >
        {people.map((p) => (
          // biome-ignore lint/a11y/noLabelWithoutControl: the radio inside is the control
          <label
            key={p.id}
            className="flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm has-data-checked:border-foreground has-data-checked:bg-muted"
          >
            <RadioGroupItem value={p.id} className="sr-only" />
            <Baton who={p.id} className="h-6" />
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{p.id === data.me ? 'You' : p.name}</span>
              <span className="truncate text-muted-foreground text-xs">{p.role}</span>
            </span>
            <span title={`${load(p.id)} open issues`} className="text-muted-foreground text-xs tabular-nums">
              {load(p.id)}
            </span>
          </label>
        ))}
      </RadioGroup>
      <Field>
        <FieldLabel>What is left to do?</FieldLabel>
        <Textarea
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey))
              event.currentTarget.form?.requestSubmit()
          }}
          placeholder="The form is done. The price still flickers once."
        />
      </Field>
      <DialogFooter>
        <Button variant="outline" onClick={close}>
          Keep it
        </Button>
        <Button type="submit" disabled={!who}>
          {who
            ? `Pass to ${who === data.me ? 'me' : data.people.find((p) => p.id === who)?.name.split(' ')[0]}`
            : 'Pass it on'}
        </Button>
      </DialogFooter>
    </form>
  )
}
