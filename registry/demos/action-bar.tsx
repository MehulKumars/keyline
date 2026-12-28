'use client'

import { ArchiveIcon, FolderSimpleIcon, PauseIcon, PrinterIcon, TruckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { ActionBar } from '@/components/ui/action-bar'
import { Checkbox } from '@/components/ui/checkbox'
import { Toaster, toast } from '@/components/ui/toast'

const parcels = [
  { id: 'KP-4471', to: 'Ingrid Solheim, Bergen', what: 'Two mugs, one bowl', weight: '1.4 kg' },
  { id: 'KP-4472', to: 'Tomás Rivera, Porto', what: 'Dinner plates, set of six', weight: '4.9 kg' },
  { id: 'KP-4474', to: 'Yuki Arai, Leeds', what: 'Teapot', weight: '1.1 kg' },
  { id: 'KP-4475', to: 'Priya Nair, Ghent', what: 'Vase, tall', weight: '2.6 kg' },
  { id: 'KP-4478', to: 'Colm Doherty, Derry', what: 'Two bowls', weight: '1.2 kg' },
  { id: 'KP-4480', to: 'Amélie Laurent, Lyon', what: 'Butter dish', weight: '0.7 kg' },
]

/** Select a few parcels. Escape lets go of them. */
export function ParcelsToSend() {
  const [on, setOn] = useState<string[]>(['KP-4472', 'KP-4474', 'KP-4475'])
  const [sent, setSent] = useState<string[]>([])
  const [busy, setBusy] = useState<string>()
  const left = parcels.filter((p) => !sent.includes(p.id))
  const say = (n: number) => `${n} ${n === 1 ? 'parcel' : 'parcels'}`
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h2 className="pb-3 font-semibold text-lg">To send today</h2>
      <ul className="divide-y divide-border border-y">
        {left.map((p) => (
          <li key={p.id}>
            {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
            <label className="flex cursor-pointer items-center gap-3 px-2 py-3 text-sm hover:bg-muted has-data-checked:bg-brand-soft">
              <Checkbox
                checked={on.includes(p.id)}
                onCheckedChange={(c) => setOn(c ? [...on, p.id] : on.filter((id) => id !== p.id))}
              />
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{p.to}</span>
                <span className="truncate text-muted-foreground">{p.what}</span>
              </span>
              <span className="text-muted-foreground tabular-nums">{p.weight}</span>
            </label>
          </li>
        ))}
        {left.length === 0 && (
          <li className="py-10 text-center text-muted-foreground text-sm">Everything is on its way.</li>
        )}
      </ul>
      <ActionBar
        className="mt-6"
        count={on.length}
        total={left.length}
        busy={busy}
        onSelectAll={() => setOn(left.map((p) => p.id))}
        onClear={() => setOn([])}
        actions={[
          {
            id: 'print',
            label: 'Print labels',
            icon: <PrinterIcon />,
            onClick: () => {
              setBusy(`Printing ${on.length} ${on.length === 1 ? 'label' : 'labels'}`)
              setTimeout(() => setBusy(undefined), 1600)
            },
          },
          {
            id: 'hold',
            label: 'Hold',
            icon: <PauseIcon />,
            onClick: () => toast(`${say(on.length)} on hold until tomorrow`),
          },
          {
            id: 'sent',
            label: 'Mark as sent',
            icon: <TruckIcon />,
            onClick: () => {
              const before = sent
              setSent([...sent, ...on])
              setOn([])
              toast.success(`${say(on.length)} marked as sent`, {
                action: { label: 'Undo', onClick: () => setSent(before) },
              })
            },
          },
        ]}
      />
      <Toaster />
    </div>
  )
}

/** While the work runs, the bar says what it is doing and the actions wait. */
export function Working() {
  return (
    <ActionBar
      count={24}
      onClear={() => {}}
      busy="Moving 24 recordings to Winter field trip"
      actions={[
        { id: 'move', label: 'Move', icon: <FolderSimpleIcon />, onClick: () => {} },
        { id: 'archive', label: 'Archive', icon: <ArchiveIcon />, onClick: () => {} },
      ]}
    />
  )
}
