'use client'

import { FilmReelIcon, FolderSimpleIcon, PrinterIcon, SnowflakeIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Badge } from '@/components/ui/badge'
import { RowList } from '@/components/ui/row-list'

interface Reel {
  id: string
  title: string
  year: number
  length: string
  note?: string
  state: 'scan' | 'clean' | 'cold'
}

const reels: Reel[] = [
  { id: 'NF-0218', title: 'Herring season, Ålesund', year: 1931, length: '11 min', state: 'scan' },
  {
    id: 'NF-0344',
    title: 'Opening of the Vemork line',
    year: 1938,
    length: '7 min',
    note: 'Nitrate',
    state: 'scan',
  },
  { id: 'NF-0351', title: 'Ski jumpers, unknown hill', year: 1935, length: '4 min', state: 'scan' },
  { id: 'NF-0407', title: 'The baker on Torggata', year: 1949, length: '19 min', state: 'clean' },
  {
    id: 'NF-0412',
    title: 'School gymnastics, part two',
    year: 1952,
    length: '13 min',
    note: 'Torn',
    state: 'clean',
  },
  {
    id: 'NF-0088',
    title: 'Launch of a whale catcher',
    year: 1926,
    length: '6 min',
    note: 'Nitrate',
    state: 'cold',
  },
  { id: 'NF-0091', title: 'Midsummer at Lista', year: 1927, length: '9 min', state: 'cold' },
]

/** Click into the list, then J, K, X, Shift and an arrow. Enter opens. */
export function FilmArchive() {
  const [on, setOn] = useState<string[]>(['NF-0344'])
  const [open, setOpen] = useState<Reel>()
  const of = (state: Reel['state']) => reels.filter((r) => r.state === state)
  return (
    <div className="w-full max-w-3xl">
      <div className="panel overflow-hidden">
        <RowList
          label="Film reels"
          sections={[
            { id: 'scan', title: 'Ready to scan', icon: <FilmReelIcon />, items: of('scan') },
            { id: 'clean', title: 'Being cleaned', icon: <FolderSimpleIcon />, items: of('clean') },
            { id: 'cold', title: 'In the cold store', icon: <SnowflakeIcon />, items: of('cold') },
          ]}
          getKey={(r) => r.id}
          getLabel={(r) => r.title}
          selected={on}
          onSelectedChange={setOn}
          onOpen={setOpen}
          renderRow={(r) => (
            <>
              <span className="w-18 shrink-0 text-muted-foreground tabular-nums max-sm:hidden">{r.id}</span>
              <span className="min-w-0 flex-1 truncate">{r.title}</span>
              {r.note && <Badge>{r.note}</Badge>}
              <span className="w-10 text-right text-muted-foreground tabular-nums max-sm:hidden">
                {r.year}
              </span>
              <span className="w-14 text-right text-muted-foreground tabular-nums">{r.length}</span>
            </>
          )}
        />
      </div>
      <p role="status" className="h-10 px-1 pt-3 text-muted-foreground text-sm">
        {open && `Opened ${open.title}, ${open.year}.`}
      </p>
      <ActionBar
        count={on.length}
        onClear={() => setOn([])}
        actions={[
          { id: 'label', label: 'Print labels', icon: <PrinterIcon />, onClick: () => setOn([]) },
          { id: 'cold', label: 'To the cold store', icon: <SnowflakeIcon />, onClick: () => setOn([]) },
        ]}
      />
    </div>
  )
}
