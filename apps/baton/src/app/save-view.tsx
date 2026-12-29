import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { saveView } from '../data/store'
import type { Display, Rule } from '../data/types'

/** Keeps the filters and the display under a name, for everyone. */
export function SaveView({ rules, display, teamId }: { rules: Rule[]; display: Display; teamId?: string }) {
  const [name, setName] = useState('')
  const navigate = useNavigate()
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>Save view</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Save as a view</PopoverTitle>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim()) return
            const all = teamId ? [...rules, { field: 'team', values: [teamId] }] : rules
            navigate(`/view/${saveView({ name: name.trim(), rules: all, display, team: teamId })}`)
          }}
        >
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Late and about money"
            />
          </Field>
          <Button type="submit" size="sm" disabled={!name.trim()} className="justify-self-end">
            Save
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
