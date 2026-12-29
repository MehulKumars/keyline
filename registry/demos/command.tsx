import {
  CalendarIcon,
  FilePlusIcon,
  GearIcon,
  MoonIcon,
  UserPlusIcon,
  UsersIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Command, CommandDialog, type CommandSection } from '@/components/ui/command'

const groups: CommandSection[] = [
  {
    label: 'Create',
    items: [
      { value: 'invoice', label: 'New invoice', icon: <FilePlusIcon />, shortcut: 'Ctrl I' },
      { value: 'client', label: 'Add client', icon: <UserPlusIcon />, keywords: ['customer'] },
    ],
  },
  {
    label: 'Settings',
    items: [
      { value: 'theme', label: 'Switch to dark mode', icon: <MoonIcon />, keywords: ['theme'] },
      { value: 'settings', label: 'Open settings', icon: <GearIcon />, shortcut: 'Ctrl ,' },
    ],
  },
]

export function Palette() {
  return <CommandDialog groups={groups} trigger={<Button variant="outline">Search actions, Ctrl K</Button>} />
}

export function Inline() {
  return <Command groups={groups} className="panel max-w-md bg-panel" />
}

/** Commands about what is selected. Two of them lead to a list of their own; Backspace comes back. */
export function AboutSelection() {
  const [who, setWho] = useState('Marta Lindgren')
  const [day, setDay] = useState('Thursday')
  const choice = (label: string, now: string, set: (next: string) => void) => ({
    value: label,
    label,
    checked: label === now,
    onSelect: () => set(label),
  })
  return (
    <Command
      className="panel w-full max-w-md bg-panel"
      context={`2 deliveries, ${who} on ${day}`}
      groups={[
        {
          label: 'These deliveries',
          items: [
            {
              value: 'driver',
              label: 'Give to another driver',
              icon: <UsersIcon />,
              page: {
                placeholder: 'Who drives?',
                groups: [
                  {
                    label: 'On shift today',
                    items: ['Marta Lindgren', 'Idris Bakker', 'Tomoko Hale'].map((n) =>
                      choice(n, who, setWho),
                    ),
                  },
                ],
              },
            },
            {
              value: 'day',
              label: 'Move to another day',
              icon: <CalendarIcon />,
              hint: day,
              page: {
                placeholder: 'Which day?',
                groups: [
                  {
                    label: 'This week',
                    items: ['Wednesday', 'Thursday', 'Friday'].map((d) => choice(d, day, setDay)),
                  },
                ],
              },
            },
          ],
        },
        ...groups.slice(1),
      ]}
    />
  )
}
