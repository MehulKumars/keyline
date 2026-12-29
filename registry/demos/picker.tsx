'use client'

import {
  CheckCircleIcon,
  CircleDashedIcon,
  CircleHalfIcon,
  CircleIcon,
  PauseCircleIcon,
  TagIcon,
  UserCircleDashedIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Picker, type PickerOption } from '@/components/ui/picker'

const stages: PickerOption[] = [
  { value: 'asked', label: 'Asked for', icon: <CircleDashedIcon /> },
  { value: 'parts', label: 'Waiting for parts', icon: <PauseCircleIcon />, keywords: ['order', 'blocked'] },
  { value: 'bench', label: 'On the bench', icon: <CircleHalfIcon />, keywords: ['doing', 'now'] },
  { value: 'test', label: 'Being tested', icon: <CircleIcon /> },
  { value: 'ready', label: 'Ready to collect', icon: <CheckCircleIcon />, keywords: ['done'] },
]
const people = ['Joost Vermeer', 'Elif Demir', 'Rune Aasen', 'Hye-jin Seo', 'Paulo Siqueira']
const crew: PickerOption[] = [
  { value: '', label: 'Nobody', icon: <UserCircleDashedIcon /> },
  ...people.map((name, i) => ({
    value: name,
    label: name,
    icon: <Avatar name={name} size="xs" />,
    hint: `${[3, 5, 0, 2, 1][i]} jobs`,
  })),
]

/** Three facts about one repair, each changed from its own button. Type to search, or press a number. */
export function RepairCard() {
  const [stage, setStage] = useState('parts')
  const [who, setWho] = useState('Elif Demir')
  const [labels, setLabels] = useState(['valve', 'warranty'])
  const [known, setKnown] = useState<PickerOption[]>([
    { value: 'valve', label: 'Valve' },
    { value: 'solder', label: 'Solder' },
    { value: 'dent', label: 'Dent' },
    { value: 'warranty', label: 'Warranty' },
    { value: 'rush', label: 'Needed for a concert' },
  ])
  const at = stages.find((s) => s.value === stage)
  return (
    <article className="panel w-full max-w-md p-5">
      <h3 className="font-semibold">Flugelhorn, second valve sticks</h3>
      <p className="pt-1 text-muted-foreground text-sm">Brought in by the Tranby town band on Thursday.</p>
      <div className="flex flex-wrap gap-2 pt-4">
        <Picker
          items={stages}
          value={stage}
          onValueChange={setStage}
          placeholder="Change stage"
          numbered
          trigger={
            <Button variant="outline" size="sm" aria-label={`Stage: ${at?.label}`}>
              {at?.icon} {at?.label}
            </Button>
          }
        />
        <Picker
          items={crew}
          value={who}
          onValueChange={setWho}
          placeholder="Give it to"
          trigger={
            <Button variant="outline" size="sm" aria-label={`With: ${who || 'nobody'}`}>
              {who ? <Avatar name={who} size="xs" className="-ml-1 size-5" /> : <UserCircleDashedIcon />}
              {who || 'Nobody'}
            </Button>
          }
        />
        <Picker
          multiple
          items={known}
          value={labels}
          onValueChange={setLabels}
          placeholder="Find or add a label"
          onCreate={(label) => {
            const value = label.toLowerCase()
            setKnown([...known, { value, label }])
            setLabels([...labels, value])
          }}
          trigger={
            <Button variant="outline" size="sm" aria-label={`${labels.length} labels`}>
              <TagIcon />
              {known
                .filter((o) => labels.includes(o.value))
                .map((o) => o.label)
                .join(', ') || 'Labels'}
            </Button>
          }
        />
      </div>
    </article>
  )
}
