import { ClockIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Board, type BoardCard, moveCard } from '@/components/blocks/board'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/cn'

interface Job extends BoardCard {
  bike: string
  due: string
  late?: boolean
  who?: string
}

const start: Job[] = [
  { id: 'j1', column: 'in', title: 'Puncture and gear tune', bike: 'Ridgeback Tensor', due: 'Thursday' },
  { id: 'j2', column: 'in', title: 'Child seat fitted', bike: 'Pashley Britannia', due: 'Friday' },
  { id: 'j3', column: 'in', title: 'Headset, crown race seated', bike: 'Surly Straggler', due: 'Friday' },
  {
    id: 'j4',
    column: 'stand',
    title: 'Full service',
    bike: 'Brompton C Line',
    due: 'Today',
    who: 'Tomasz Wrona',
  },
  {
    id: 'j5',
    column: 'stand',
    title: 'Hydraulic brake bleed',
    bike: 'Orbea Vibe',
    due: 'Tomorrow',
    who: 'Ines Barros',
  },
  {
    id: 'j6',
    column: 'stand',
    title: 'New bottom bracket',
    bike: 'Genesis Croix de Fer',
    due: 'Tomorrow',
    who: 'Priya Nair',
  },
  {
    id: 'j7',
    column: 'parts',
    title: 'Rear wheel rebuild',
    bike: 'Dawes Galaxy',
    due: 'Yesterday',
    late: true,
    who: 'Tomasz Wrona',
  },
  { id: 'j8', column: 'ready', title: 'Battery contact cleaned', bike: 'Tern GSD', due: 'Since Monday' },
]

/** Drag a card, or focus one and press Space. The stand holds two bikes, so it warns at three. */
export function RepairStand() {
  const [jobs, setJobs] = useState(start)
  return (
    <Board
      label="Repairs"
      className="h-[26rem]"
      columns={[
        { id: 'in', title: 'Taken in' },
        { id: 'stand', title: 'On the stand', limit: 2 },
        { id: 'parts', title: 'Waiting for parts' },
        { id: 'ready', title: 'Ready' },
      ]}
      cards={jobs}
      onMove={(id, column, index) => setJobs((now) => moveCard(now, id, column, index))}
      onAdd={() => {}}
      renderCard={(job) => (
        <div className="grid gap-2">
          <div className="grid gap-0.5 pr-6">
            <p className="font-medium">{job.title}</p>
            <p className="text-muted-foreground">{job.bike}</p>
          </div>
          <div className="flex h-6 items-center justify-between text-xs">
            <span
              className={cn(
                'flex items-center gap-1 text-muted-foreground',
                job.late && 'font-medium text-destructive-text',
              )}
            >
              <ClockIcon aria-hidden className="size-3.5" />
              {job.late ? `Late, ${job.due.toLowerCase()}` : job.due}
            </span>
            {job.who && <Avatar name={job.who} size="xs" />}
          </div>
        </div>
      )}
    />
  )
}
