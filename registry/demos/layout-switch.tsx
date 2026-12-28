import { useState } from 'react'
import { LayoutSwitch, type LayoutView } from '@/components/motion/layout-switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

const stages = [
  { id: 'waiting', name: 'Waiting for parts' },
  { id: 'bench', name: 'On the bench' },
  { id: 'ready', name: 'Ready to collect' },
]

const repairs = [
  { id: '318', what: 'Peugeot PX-10', job: 'Straighten the fork, new headset', due: '2 Dec', stage: 'bench' },
  { id: '321', what: 'Cargo bike, blue', job: 'Brake pads front and back', due: '3 Dec', stage: 'ready' },
  { id: '322', what: 'Brompton M6L', job: 'Rear hinge and bushings', due: '5 Dec', stage: 'waiting' },
  {
    id: '325',
    what: 'Child bike, 16 inch',
    job: 'Chain, valve, stabilisers off',
    due: '5 Dec',
    stage: 'ready',
  },
  { id: '326', what: 'Koga Miyata', job: 'Rebuild the rear wheel, 36 spokes', due: '8 Dec', stage: 'bench' },
  { id: '329', what: 'Gazelle Tour', job: 'Hub gear slips in third', due: '9 Dec', stage: 'waiting' },
]

/** One day in a bicycle workshop. The board answers what is stuck, the list answers what is due next. */
export function Workshop() {
  const [view, setView] = useState<LayoutView>('list')
  return (
    <div className="grid min-h-[34rem] w-full max-w-3xl content-start gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-lg">Repairs</h3>
        <ToggleGroup
          aria-label="Show repairs as"
          value={[view]}
          onValueChange={(next) => next[0] && setView(next[0] as LayoutView)}
        >
          <ToggleGroupItem value="list">List</ToggleGroupItem>
          <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
          <ToggleGroupItem value="board">Board</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <LayoutSwitch
        aria-label="Repairs"
        view={view}
        items={repairs}
        getKey={(r) => r.id}
        groups={stages}
        getGroup={(r) => r.stage}
        renderItem={(r, as) => (
          <div
            className={cn(
              'grid h-full gap-x-4 gap-y-1 px-4 py-3 text-sm',
              as === 'list' && 'grid-cols-[1fr_auto] items-center sm:grid-cols-[11rem_1fr_auto]',
            )}
          >
            <p className="truncate font-medium">{r.what}</p>
            <p
              className={cn(
                'text-muted-foreground',
                as === 'list'
                  ? 'order-last col-span-full truncate sm:order-none sm:col-span-1'
                  : 'line-clamp-2 min-h-[2lh]',
              )}
            >
              {r.job}
            </p>
            <p className="text-muted-foreground tabular-nums">{r.due}</p>
          </div>
        )}
      />
    </div>
  )
}
