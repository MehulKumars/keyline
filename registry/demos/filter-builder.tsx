'use client'

import { BuildingsIcon, CalendarDotsIcon, MusicNotesIcon, WrenchIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { FilterBuilder, type FilterRule, passes } from '@/components/blocks/filter-builder'
import { Button } from '@/components/ui/button'

const instruments = [
  { name: 'Yamaha YAS-280 alto saxophone', family: 'reed', state: 'ready', at: 'Tøyen', due: 'none' },
  { name: 'Bass clarinet, school model', family: 'reed', state: 'lent', at: 'Tøyen', due: 'week' },
  { name: 'Three-quarter cello', family: 'string', state: 'lent', at: 'Grünerløkka', due: 'late' },
  { name: 'Half-size violin, new bow', family: 'string', state: 'ready', at: 'Grünerløkka', due: 'none' },
  { name: 'Euphonium', family: 'brass', state: 'repair', at: 'Tøyen', due: 'none' },
  { name: 'Pocket trumpet', family: 'brass', state: 'lent', at: 'Majorstua', due: 'late' },
  { name: 'Djembe, 12 inch', family: 'drum', state: 'ready', at: 'Majorstua', due: 'none' },
]
const list = (...pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }))
const fields = [
  {
    id: 'family',
    label: 'Kind',
    icon: <MusicNotesIcon />,
    options: list(['reed', 'Reeds'], ['brass', 'Brass'], ['string', 'Strings'], ['drum', 'Drums']),
  },
  {
    id: 'state',
    label: 'State',
    icon: <WrenchIcon />,
    options: list(['ready', 'On the shelf'], ['lent', 'Lent out'], ['repair', 'Being repaired']),
  },
  {
    id: 'at',
    label: 'Branch',
    icon: <BuildingsIcon />,
    options: list(['Tøyen', 'Tøyen'], ['Grünerløkka', 'Grünerløkka'], ['Majorstua', 'Majorstua']),
  },
  {
    id: 'due',
    label: 'Due back',
    icon: <CalendarDotsIcon />,
    options: list(['late', 'Overdue'], ['week', 'This week'], ['none', 'Not lent']),
  },
]

/** Press the middle of a chip to turn it round: "is" becomes "is not". */
export function InstrumentLoans() {
  const [rules, setRules] = useState<FilterRule[]>([
    { field: 'state', values: ['lent', 'repair'] },
    { field: 'at', not: true, values: ['Majorstua'] },
  ])
  const found = instruments.filter((i) => passes(rules, (field) => i[field as keyof typeof i]))
  return (
    <div className="w-full max-w-2xl">
      <FilterBuilder
        fields={fields}
        value={rules}
        onValueChange={setRules}
        actions={
          <Button variant="outline" size="sm" className="ml-auto">
            Save view
          </Button>
        }
      />
      <ul className="mt-3 divide-y divide-border border-y text-sm">
        {found.map((i) => (
          <li key={i.name} className="flex justify-between gap-4 py-2.5">
            <span className="truncate">{i.name}</span>
            <span className="shrink-0 text-muted-foreground">{i.at}</span>
          </li>
        ))}
        {!found.length && (
          <li className="py-8 text-center text-muted-foreground">No instrument fits. Remove a condition.</li>
        )}
      </ul>
      <p role="status" className="pt-2 text-muted-foreground text-sm">
        {found.length} of {instruments.length} instruments
      </p>
    </div>
  )
}
