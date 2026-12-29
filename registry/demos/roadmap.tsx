'use client'

import { useState } from 'react'
import { Roadmap, type RoadmapSection, type RoadmapZoom } from '@/components/blocks/roadmap'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const on = (month: number, day: number, year = 2027) => new Date(year, month - 1, day)
const plan: RoadmapSection[] = [
  {
    id: 'ground',
    title: 'Ground floor',
    rows: [
      {
        id: 'maps',
        name: 'Maps that were wrong',
        start: on(1, 11),
        end: on(4, 2),
        progress: 0.62,
        marks: [
          { id: 'loans', name: 'Loans agreed', at: on(1, 29), done: true },
          { id: 'texts', name: 'Wall texts printed', at: on(3, 12) },
        ],
      },
      {
        id: 'salt',
        name: 'Salt, a history',
        start: on(4, 12),
        end: on(7, 23),
        progress: 0.1,
        marks: [{ id: 'cases', name: 'Glass cases arrive', at: on(6, 1) }],
      },
    ],
  },
  {
    id: 'upper',
    title: 'Upper gallery',
    rows: [
      { id: 'kites', name: 'Kites of the Pacific', start: on(12, 7, 2026), end: on(3, 5), progress: 0.85 },
      { id: 'children', name: 'Children’s workshop, rebuilt', start: on(3, 22), end: on(5, 28) },
      { id: 'night', name: 'Late opening on Thursdays', start: on(2, 15), end: on(8, 30), progress: 0.2 },
    ],
  },
]

/** Drag a bar or one of its ends. Or focus a bar and use the arrow keys. */
export function MuseumYear() {
  const [sections, setSections] = useState(plan)
  const [zoom, setZoom] = useState<RoadmapZoom>('quarter')
  return (
    <div className="w-full max-w-5xl">
      <ToggleGroup
        variant="segmented"
        aria-label="Scale"
        value={[zoom]}
        onValueChange={([next]) => next && setZoom(next as RoadmapZoom)}
        className="mb-3"
      >
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
        <ToggleGroupItem value="quarter">Quarter</ToggleGroupItem>
        <ToggleGroupItem value="year">Year</ToggleGroupItem>
      </ToggleGroup>
      <Roadmap
        label="Exhibitions in 2027"
        className="panel"
        zoom={zoom}
        today={on(2, 24)}
        locale="en-GB"
        sections={sections}
        onChange={(id, dates) =>
          setSections(
            sections.map((s) => ({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...dates } : r)) })),
          )
        }
        renderSide={(row) => (
          <span className="text-muted-foreground text-xs tabular-nums max-sm:hidden">
            {Math.round((row.progress ?? 0) * 100)}%
          </span>
        )}
      />
    </div>
  )
}
