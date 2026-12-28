import { FilePlusIcon, GearIcon, MoonIcon, UserPlusIcon } from '@phosphor-icons/react'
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
  return <Command groups={groups} className="panel max-w-md" />
}
