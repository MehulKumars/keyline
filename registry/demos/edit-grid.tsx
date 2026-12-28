'use client'

import { useState } from 'react'
import { EditGrid, type GridColumn, type GridRows } from '@/components/blocks/edit-grid'

const whole = (value: string) =>
  /^\d+$/.test(value) ? undefined : value ? 'Write a whole number, such as 24' : 'Fill in how many'

const baking: GridColumn[] = [
  { id: 'loaf', header: 'Loaf', width: 11, check: (v) => (v ? undefined : 'Give the loaf a name') },
  { id: 'count', header: 'Loaves', width: 6, numeric: true, check: whole },
  { id: 'dough', header: 'Dough, g', width: 7, numeric: true, check: whole },
  {
    id: 'oven',
    header: 'Into the oven',
    width: 8,
    numeric: true,
    check: (v) => (/^([01]?\d|2[0-3]):[0-5]\d$/.test(v) ? undefined : 'Write a time, such as 05:30'),
  },
  { id: 'note', header: 'Note', width: 15 },
]

/** Type over a cell, drag over the numbers for their sum, or paste from a spreadsheet. */
export function SaturdayBake() {
  const [rows, setRows] = useState<GridRows>([
    ['Country sourdough', '48', '950', '04:45', 'Score twice'],
    ['Seeded rye', '30', '820', '05:10', 'Tins from the lower shelf'],
    ['Baguette', '72', '350', '05:40', ''],
    ['Olive and thyme', '18', 'about 700', '06:00', 'Olives are in the cold room'],
    ['Milk bread', '24', '600', '06:20', 'Contains dairy, keep apart'],
    ['Focaccia', '6', '1800', '6.45', 'Cut into 12 for the counter'],
  ])
  return (
    <EditGrid
      label="Saturday bake"
      columns={baking}
      rows={rows}
      onRowsChange={setRows}
      canAddRows
      addLabel="Add loaf"
    />
  )
}

/** One column is fixed: the part numbers come from the maker. */
export function StockCount() {
  const [rows, setRows] = useState<GridRows>([
    ['BB-2204', 'Bottom bracket, 68 mm', '14', '12'],
    ['CH-1108', 'Chain, 11 speed', '40', '40'],
    ['CB-0071', 'Brake cable, inner', '112', ''],
    ['RT-1600', 'Disc rotor, 160 mm', '22', '21'],
  ])
  return (
    <EditGrid
      label="Stock count"
      rows={rows}
      onRowsChange={setRows}
      columns={[
        { id: 'part', header: 'Part', width: 7, locked: true },
        { id: 'name', header: 'Name', width: 13, locked: true },
        { id: 'book', header: 'On paper', width: 6, numeric: true, locked: true },
        { id: 'shelf', header: 'On the shelf', width: 7, numeric: true, check: whole },
      ]}
    />
  )
}

export function NothingYet() {
  const [rows, setRows] = useState<GridRows>([])
  return (
    <EditGrid
      label="Sunday bake"
      columns={baking}
      rows={rows}
      onRowsChange={setRows}
      canAddRows
      addLabel="Add loaf"
      empty="Nothing is planned for Sunday. Add the first loaf."
    />
  )
}

export function Loading() {
  return <EditGrid label="Saturday bake" columns={baking} rows={[]} onRowsChange={() => {}} loading />
}
