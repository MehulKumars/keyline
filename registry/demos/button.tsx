import { ArrowUpIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

/** Every variant side by side. In a real screen only one of these is primary. */
export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="outline">Export</Button>
      <Button variant="soft">Following</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete project</Button>
      <Button variant="link">Read the guide</Button>
    </div>
  )
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">
        <PlusIcon weight="bold" /> Add row
      </Button>
      <Button>
        <PlusIcon weight="bold" /> New project
      </Button>
      <Button size="lg">Start a project</Button>
      <Button size="icon" variant="outline" aria-label="Scroll to top">
        <ArrowUpIcon />
      </Button>
      <Button size="icon-sm" variant="ghost" aria-label="Delete">
        <TrashIcon />
      </Button>
    </div>
  )
}

/** Click it: the label is replaced by a spinner and the button keeps its width. */
export function Loading() {
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        loading={busy}
        onClick={() => {
          setBusy(true)
          setTimeout(() => setBusy(false), 1600)
        }}
      >
        Publish site
      </Button>
      <Button disabled>Publish site</Button>
    </div>
  )
}
