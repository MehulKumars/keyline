import { useState } from 'react'
import { ReorderList } from '@/components/motion/reorder-list'

const songs = [
  { id: 'harbour', name: 'Harbour lights', length: '3:42' },
  { id: 'slow', name: 'Slow train to Brno', length: '5:10' },
  { id: 'paper', name: 'Paper boats', length: '2:58' },
  { id: 'north', name: 'North of the river', length: '4:21' },
  { id: 'last', name: 'Last one out', length: '6:03' },
]

/** Drag by the dots, or focus them and use the arrow keys. */
export function SetList() {
  const [set, setSet] = useState(songs)
  return (
    <div className="w-full max-w-sm">
      <h3 className="pb-2 font-semibold">Set for Friday</h3>
      <ReorderList
        label="Songs in playing order"
        items={set}
        onReorder={setSet}
        getKey={(s) => s.id}
        getLabel={(s) => s.name}
        className="-mx-2"
        itemClassName="px-2"
      >
        {(song) => (
          <p className="flex h-11 items-center justify-between text-sm">
            <span className="truncate">{song.name}</span>
            <span className="text-muted-foreground tabular-nums">{song.length}</span>
          </p>
        )}
      </ReorderList>
    </div>
  )
}
