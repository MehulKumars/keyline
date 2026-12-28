import { useState } from 'react'
import { FilterBar, type FilterValue, filterRows, type SavedView } from '@/components/blocks/filter-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMeta, ItemTitle } from '@/components/ui/item'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const jobs = [
  { id: '1', work: 'Rear wheel rebuild', bike: 'Dawes Galaxy', state: 'parts', who: 'ines', due: 3 },
  { id: '2', work: 'Full service', bike: 'Brompton C Line', state: 'repair', who: 'tomasz', due: 0 },
  { id: '3', work: 'Hydraulic brake bleed', bike: 'Orbea Vibe', state: 'repair', who: 'ines', due: 1 },
  { id: '4', work: 'New bottom bracket', bike: 'Genesis Croix de Fer', state: 'parts', who: 'priya', due: 1 },
  {
    id: '5',
    work: 'Puncture and gear tune',
    bike: 'Ridgeback Tensor',
    state: 'ready',
    who: 'tomasz',
    due: 0,
  },
]
type Job = (typeof jobs)[number]

const states = [
  { value: 'repair', label: 'In repair' },
  { value: 'parts', label: 'Waiting for parts' },
  { value: 'ready', label: 'Ready' },
]
const people = [
  { value: 'ines', label: 'Ines' },
  { value: 'tomasz', label: 'Tomasz' },
  { value: 'priya', label: 'Priya' },
]
const days = ['Today', 'Tomorrow', 'Wednesday', 'Thursday']
const all: FilterValue = { query: '', filters: {}, sort: 'due' }

const badge = (state: string) => (
  <Badge variant={state === 'ready' ? 'success' : state === 'parts' ? 'warning' : 'neutral'}>
    {states.find((s) => s.value === state)?.label}
  </Badge>
)
/** What the bar needs to know about a row. */
const rules = {
  text: (j: Job) => `${j.work} ${j.bike}`,
  field: (j: Job, id: string) => (id === 'state' ? j.state : j.who),
  sort: {
    due: (a: Job, b: Job) => a.due - b.due,
    work: (a: Job, b: Job) => a.work.localeCompare(b.work),
  },
}
const count = (n: number) => `${n} ${n === 1 ? 'job' : 'jobs'}`

function NoMatch({ onClear }: { onClear: () => void }) {
  return (
    <Empty className="border-y">
      <EmptyTitle>No job matches</EmptyTitle>
      <EmptyDescription>Take a filter off, or search for the bike instead of the work.</EmptyDescription>
      <EmptyActions>
        <Button size="sm" variant="outline" onClick={onClear}>
          Show all jobs
        </Button>
      </EmptyActions>
    </Empty>
  )
}

/** Pick a filter, then "Save view" appears because no saved view matches. */
export function RepairJobs() {
  const [value, setValue] = useState<FilterValue>({ ...all, filters: { state: ['repair', 'parts'] } })
  const [views, setViews] = useState<SavedView[]>([
    { id: 'all', name: 'All jobs', value: all },
    { id: 'parts', name: 'Waiting for parts', value: { ...all, filters: { state: ['parts'] } } },
  ])
  const shown = filterRows(jobs, value, rules)
  return (
    <div className="grid max-w-4xl gap-3">
      <FilterBar
        fields={[
          { id: 'state', label: 'State', options: states },
          { id: 'who', label: 'Mechanic', options: people },
        ]}
        sorts={[
          { value: 'due', label: 'Due first' },
          { value: 'work', label: 'Work, A to Z' },
        ]}
        value={value}
        onValueChange={setValue}
        views={views}
        onSaveView={(name, saved) => setViews([...views, { id: name, name, value: saved }])}
        count={count(shown.length)}
        searchLabel="Search work or bike"
      />
      {shown.length === 0 ? (
        <NoMatch onClear={() => setValue(all)} />
      ) : (
        <ItemGroup className="border-y">
          {shown.map((j) => (
            <Item key={j.id}>
              <ItemContent>
                <ItemTitle>{j.work}</ItemTitle>
                <ItemDescription>{j.bike}</ItemDescription>
              </ItemContent>
              {badge(j.state)}
              <ItemMeta className="w-20 text-right max-sm:w-auto">{days[j.due]}</ItemMeta>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

/** Filter chips over a real table. Not Data table: that one brings its own search and order. */
export function JobsAsTable() {
  const [value, setValue] = useState<FilterValue>({ ...all, filters: { who: ['ines', 'priya'] } })
  const shown = filterRows(jobs, value, rules)
  return (
    <div className="grid max-w-4xl gap-3">
      <FilterBar
        fields={[
          { id: 'state', label: 'State', options: states },
          { id: 'who', label: 'Mechanic', options: people },
        ]}
        sorts={[
          { value: 'due', label: 'Due first' },
          { value: 'work', label: 'Work, A to Z' },
        ]}
        value={value}
        onValueChange={setValue}
        count={count(shown.length)}
        searchLabel="Search work or bike"
      />
      {shown.length === 0 ? (
        <NoMatch onClear={() => setValue(all)} />
      ) : (
        <Table aria-label="Repair jobs" containerClassName="border-t">
          <TableHeader>
            <TableRow>
              <TableHead className="pl-0">Work</TableHead>
              <TableHead className="max-sm:hidden">Bike</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="max-sm:hidden">Mechanic</TableHead>
              <TableHead className="pr-0">Due</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((j) => (
              <TableRow key={j.id}>
                <TableCell className="pl-0 font-medium">{j.work}</TableCell>
                <TableCell className="text-muted-foreground max-sm:hidden">{j.bike}</TableCell>
                <TableCell>{badge(j.state)}</TableCell>
                <TableCell className="max-sm:hidden">
                  {people.find((p) => p.value === j.who)?.label}
                </TableCell>
                <TableCell className="whitespace-nowrap pr-0">{days[j.due]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
