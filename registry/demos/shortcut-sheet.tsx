'use client'

import { KeyboardIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ShortcutList, ShortcutSheet } from '@/components/ui/shortcut-sheet'
import { useHotkeys } from '@/hooks/use-hotkeys'

const shots = [
  'Grey heron, lifting off',
  'Heron, blurred',
  'Two coots',
  'Reed bed at six',
  'Kingfisher, branch',
]

/** The keys work: K keeps a picture, R rejects it, arrows move. The sheet is made from what is registered. */
export function SortPictures() {
  const [at, setAt] = useState(0)
  const [kept, setKept] = useState<Record<string, 'Kept' | 'Rejected'>>({})
  const [open, setOpen] = useState(false)
  const go = (by: number) => setAt((n) => Math.min(shots.length - 1, Math.max(0, n + by)))
  const mark = (how: 'Kept' | 'Rejected') => {
    setKept({ ...kept, [shots[at] as string]: how })
    go(1)
  }
  useHotkeys([
    { keys: 'k', label: 'Keep the picture', group: 'Sorting', run: () => mark('Kept') },
    { keys: 'r', label: 'Reject the picture', group: 'Sorting', run: () => mark('Rejected') },
    { keys: ['arrowdown', 'space'], label: 'Next picture', group: 'Moving', run: () => go(1) },
    { keys: 'arrowup', label: 'Picture before', group: 'Moving', run: () => go(-1) },
    { keys: 'g s', label: 'Go to the start', group: 'Moving', run: () => setAt(0) },
  ])
  return (
    <div className="w-full max-w-sm">
      <ol className="divide-y divide-border border-y text-sm">
        {shots.map((name, i) => (
          <li
            key={name}
            aria-current={i === at || undefined}
            className="flex justify-between px-3 py-2 aria-[current]:bg-brand-soft"
          >
            {name}
            <span className="text-muted-foreground">{kept[name]}</span>
          </li>
        ))}
      </ol>
      <Button variant="ghost" size="sm" className="mt-3" onClick={() => setOpen(true)}>
        <KeyboardIcon /> Shortcuts
      </Button>
      <ShortcutSheet open={open} onOpenChange={setOpen} />
    </div>
  )
}

/** The same list on a help page. */
export function OnAPage() {
  return (
    <ShortcutList
      className="w-full max-w-md"
      hotkeys={[
        { keys: 'mod+k', label: 'Search everything', group: 'Everywhere', run: () => {} },
        { keys: 'mod+z', label: 'Undo', group: 'Everywhere', run: () => {} },
        { keys: 'g i', label: 'Open the inbox', group: 'Go to', run: () => {} },
        { keys: 'g c', label: 'Open the calendar', group: 'Go to', run: () => {} },
        { keys: ['j', 'arrowdown'], label: 'Next message', group: 'Messages', run: () => {} },
        { keys: 'shift+u', label: 'Mark as unread', group: 'Messages', run: () => {} },
      ]}
    />
  )
}
