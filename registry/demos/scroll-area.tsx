import { ScrollArea } from '@/components/ui/scroll-area'

const notes = Array.from({ length: 14 }, (_, i) => `Version 2.${14 - i}: fixes and small changes`)
const tags = ['Sourdough', 'Rye', 'Focaccia', 'Brioche', 'Flatbread', 'Ciabatta', 'Bagels', 'Challah', 'Pita']

export function ReleaseNotes() {
  return (
    <ScrollArea fade label="Release notes" className="panel h-56 max-w-sm">
      <ul className="divide-y px-4 text-sm">
        {notes.map((note) => (
          <li key={note} className="py-2.5">
            {note}
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}

export function Sideways() {
  return (
    <ScrollArea fade orientation="horizontal" label="Bread types" className="max-w-xs">
      <ul className="flex w-max gap-2 pb-3 text-sm">
        {tags.map((tag) => (
          <li key={tag} className="rounded-md bg-muted px-3 py-1.5">
            {tag}
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
