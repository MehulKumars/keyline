'use client'

import { useState } from 'react'
import { InlineEdit } from '@/components/ui/inline-edit'

/** Click a line and write. Enter keeps it, Escape takes it back. */
export function RecipeHead() {
  const [title, setTitle] = useState('Rye bread with a long rest')
  const [note, setNote] = useState(
    'Start the evening before. The dough should smell slightly sour and have bubbles along the sides of the bowl.',
  )
  const [saved, setSaved] = useState('')
  return (
    <div className="w-full max-w-lg">
      <InlineEdit
        label="Name of the recipe"
        value={title}
        onValueChange={(next) => {
          setTitle(next)
          setSaved('Name saved')
        }}
        className="font-semibold text-2xl"
      />
      <InlineEdit
        multiline
        allowEmpty
        label="Before you start"
        placeholder="Anything to know before starting?"
        value={note}
        onValueChange={(next) => {
          setNote(next)
          setSaved('Note saved')
        }}
        className="mt-3 text-muted-foreground"
      />
      <p role="status" className="h-6 pt-4 text-muted-foreground text-sm">
        {saved}
      </p>
    </div>
  )
}
