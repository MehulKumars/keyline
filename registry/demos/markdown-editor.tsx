'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { MarkdownEditor } from '@/components/ui/markdown-editor'

const NOTES = `## Tide tables work offline

Open a harbour once while you have signal and its tables stay on the phone for **30 days**.

- Works for all 214 harbours
- The date of the last update is shown above the table

### Fixed

1. Low water in Roscoff was one hour late after the clocks changed
2. The compass no longer jumps when you turn the phone

> [!NOTE]
> Tables take about 2 MB per harbour. Remove them under Settings, Storage.`

export function ReleaseNotes() {
  const [text, setText] = useState(NOTES)
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  return (
    <MarkdownEditor
      label="Release notes for 3.8"
      value={text}
      onValueChange={setText}
      className="max-w-5xl"
      footer={
        <>
          <span className="text-muted-foreground tabular-nums">{words} words</span>
          <Button size="sm">Publish notes</Button>
        </>
      }
    />
  )
}

export function Empty() {
  const [text, setText] = useState('')
  return (
    <MarkdownEditor
      label="Describe the problem"
      value={text}
      onValueChange={setText}
      placeholder="What did you do, and what happened instead?"
      emptyPreview="Your report will look like this once you write something."
      className="max-w-xl"
    />
  )
}
