import { KanbanIcon, RowsIcon, SlidersHorizontalIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useHotkeys } from '@/hooks/use-hotkeys'
import type { Display, GroupBy, OrderBy, Shown } from '../data/types'

const GROUPS: Record<GroupBy, string> = {
  status: 'Status',
  holder: 'Who has it',
  priority: 'Priority',
  project: 'Project',
  label: 'Label',
  cycle: 'Cycle',
  team: 'Team',
  none: 'Nothing',
}
const ORDERS: Record<OrderBy, string> = {
  priority: 'Priority',
  held: 'Held longest',
  due: 'Due date',
  updated: 'Last change',
  created: 'Newest',
  manual: 'By hand',
}
const CLOSED: Record<Display['closed'], string> = { none: 'Hidden', week: 'Of the last week', all: 'All' }
const SHOWN: Record<Shown, string> = {
  id: 'Number',
  trail: 'Trail',
  labels: 'Labels',
  project: 'Project',
  due: 'Due',
  estimate: 'Points',
  cycle: 'Cycle',
  pull: 'Pull request',
  updated: 'Changed',
}

function Choice<T extends string>({
  label,
  names,
  value,
  onChange,
}: {
  label: string
  names: Record<T, string>
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span aria-hidden className="text-muted-foreground">
        {label}
      </span>
      <Select items={names} value={value} onValueChange={(next) => next && onChange(next as T)}>
        <SelectTrigger aria-label={label} className="h-control-sm w-40" />
        <SelectContent>
          {(Object.keys(names) as T[]).map((key) => (
            <SelectItem key={key} value={key}>
              {names[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

/** How the list looks: rows or board, what it is grouped by, in which order, and what each row says. */
export function DisplayMenu({
  value,
  onChange,
  onReset,
}: {
  value: Display
  onChange: (next: Partial<Display>) => void
  /** There while it differs from how the page came. */
  onReset?: () => void
}) {
  const [open, setOpen] = useState(false)
  const flip = () => onChange({ layout: value.layout === 'list' ? 'board' : 'list' })
  useHotkeys([
    { keys: 'v', label: 'Display options', group: 'Lists', run: () => setOpen(true) },
    { keys: 'b', label: 'Change between list and board', group: 'Lists', run: flip },
  ])
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" size="sm" className="text-muted-foreground" />}>
        <SlidersHorizontalIcon />
        <span className="max-sm:sr-only">Display</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverTitle className="sr-only">Display options</PopoverTitle>
        <ToggleGroup
          variant="segmented"
          aria-label="Layout"
          value={[value.layout]}
          onValueChange={([next]) => next && onChange({ layout: next as Display['layout'] })}
          className="grid grid-cols-2"
        >
          <ToggleGroupItem value="list">
            <RowsIcon /> List
          </ToggleGroupItem>
          <ToggleGroupItem value="board">
            <KanbanIcon /> Board
          </ToggleGroupItem>
        </ToggleGroup>
        <Choice
          label="Group by"
          names={GROUPS}
          value={value.group}
          onChange={(group) => onChange({ group })}
        />
        <Choice label="Order" names={ORDERS} value={value.order} onChange={(order) => onChange({ order })} />
        <Choice
          label="Finished work"
          names={CLOSED}
          value={value.closed}
          onChange={(closed) => onChange({ closed })}
        />
        {/* biome-ignore lint/a11y/noLabelWithoutControl: the switch inside is the control */}
        <label className="flex cursor-pointer items-center justify-between">
          <span className="text-muted-foreground">Parts of other issues</span>
          <Switch checked={value.subIssues} onCheckedChange={(subIssues) => onChange({ subIssues })} />
        </label>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: same */}
        <label className="flex cursor-pointer items-center justify-between">
          <span className="text-muted-foreground">Empty groups</span>
          <Switch checked={value.empty} onCheckedChange={(empty) => onChange({ empty })} />
        </label>
        <fieldset className="border-t pt-3">
          <legend className="sr-only">Shown in each row</legend>
          <p aria-hidden className="pb-2 text-muted-foreground">
            Shown in each row
          </p>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(SHOWN) as Shown[]).map((key) => (
              <Toggle
                key={key}
                size="sm"
                pressed={value.shown.includes(key)}
                onPressedChange={(on) =>
                  onChange({ shown: on ? [...value.shown, key] : value.shown.filter((s) => s !== key) })
                }
              >
                {SHOWN[key]}
              </Toggle>
            ))}
          </div>
        </fieldset>
        {onReset && (
          <Button
            variant="ghost"
            size="sm"
            className="justify-self-start text-muted-foreground"
            onClick={onReset}
          >
            Back to how it was
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
