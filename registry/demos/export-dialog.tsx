'use client'

import { type ExportColumn, ExportDialog, type ExportFormat } from '@/components/blocks/export-dialog'

const columns: ExportColumn[] = [
  { key: 'plate', label: 'Bike number', width: 8 },
  { key: 'start', label: 'Taken from', width: 22 },
  { key: 'end', label: 'Returned to', width: 22 },
  { key: 'time', label: 'Start and end time', width: 40 },
  { key: 'distance', label: 'Distance', width: 6 },
  { key: 'rider', label: 'Rider name', width: 18, sensitive: 'Names a person' },
]

const formats: ExportFormat[] = [
  { value: 'csv', label: 'CSV', about: 'Opens in any spreadsheet.' },
  { value: 'json', label: 'JSON', about: 'For programs. Keeps numbers as numbers.', weight: 2.5 },
]

const shared = {
  noun: ['ride', 'rides'] as [string, string],
  columns,
  formats,
  email: 'desk@quaysidebikes.example',
  defaultOpen: true,
  onExport: async () => {
    await new Promise((r) => setTimeout(r, 900))
    return undefined
  },
}

export function RidesOfAWeek() {
  return (
    <div className="grid min-h-160 place-items-center">
      <ExportDialog
        {...shared}
        scopes={[
          { value: 'filter', label: 'What the filter shows', rows: 1284 },
          { value: 'all', label: 'Every ride since 2023', rows: 412_906 },
        ]}
      />
    </div>
  )
}

export function TooLargeToWaitFor() {
  return (
    <div className="grid min-h-160 place-items-center">
      <ExportDialog
        {...shared}
        scopes={[
          { value: 'selected', label: 'Selected rides', rows: 0 },
          { value: 'all', label: 'Every ride since 2023', rows: 412_906 },
        ]}
      />
    </div>
  )
}
