import { useState } from 'react'
import { FilterBar, type FilterValue, filterRows, type SavedView } from '@/components/blocks/filter-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMeta, ItemTitle } from '@/components/ui/item'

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

/** Pick a filter, then "Save view" appears because no saved view matches. */
export function RepairJobs() {
  const [value, setValue] = useState<FilterValue>({ ...all, filters: { state: ['repair', 'parts'] } })
  const [views, setViews] = useState<SavedView[]>([
    { id: 'all', name: 'All jobs', value: all },
    { id: 'parts', name: 'Waiting for parts', value: { ...all, filters: { state: ['parts'] } } },
  ])
  const shown = filterRows<Job>(jobs, value, {
    text: (j) => `${j.work} ${j.bike}`,
    field: (j, id) => (id === 'state' ? j.state : j.who),
    sort: { due: (a, b) => a.due - b.due, work: (a, b) => a.work.localeCompare(b.work) },
  })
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
        count={`${shown.length} ${shown.length === 1 ? 'job' : 'jobs'}`}
        searchLabel="Search work or bike"
      />
      {shown.length === 0 ? (
        <Empty className="border-y">
          <EmptyTitle>No job matches</EmptyTitle>
          <EmptyDescription>Take a filter off, or search for the bike instead of the work.</EmptyDescription>
          <EmptyActions>
            <Button size="sm" variant="outline" onClick={() => setValue(all)}>
              Show all jobs
            </Button>
          </EmptyActions>
        </Empty>
      ) : (
        <ItemGroup className="border-y">
          {shown.map((j) => (
            <Item key={j.id}>
              <ItemContent>
                <ItemTitle>{j.work}</ItemTitle>
                <ItemDescription>{j.bike}</ItemDescription>
              </ItemContent>
              <Badge variant={j.state === 'ready' ? 'success' : j.state === 'parts' ? 'warning' : 'neutral'}>
                {states.find((s) => s.value === j.state)?.label}
              </Badge>
              <ItemMeta className="w-20 text-right max-sm:w-auto">{days[j.due]}</ItemMeta>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}
