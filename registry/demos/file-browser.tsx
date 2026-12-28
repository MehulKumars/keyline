import { DownloadSimpleIcon, FolderSimplePlusIcon, TrashIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type BrowserFile, FileBrowser } from '@/components/blocks/file-browser'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

const folders: Record<string, BrowserFile[]> = {
  Documents: [
    { id: 'manuals', name: 'Manuals', kind: 'folder', size: '3 items', changed: 'Yesterday', changedAt: 9 },
    {
      id: 'receipts',
      name: 'Receipts',
      kind: 'folder',
      size: '0 items',
      changed: '2 December',
      changedAt: 3,
    },
    {
      id: '1',
      name: 'Price list 2027.pdf',
      kind: 'pdf',
      size: '184 KB',
      bytes: 184,
      changed: 'Today',
      changedAt: 10,
    },
    {
      id: '2',
      name: 'Galaxy hub before.jpg',
      kind: 'image',
      size: '2.4 MB',
      bytes: 2400,
      changed: 'Monday',
      changedAt: 8,
    },
    {
      id: '3',
      name: 'Galaxy rim after truing.jpg',
      kind: 'image',
      size: '3.1 MB',
      bytes: 3100,
      changed: 'Monday',
      changedAt: 8,
    },
    {
      id: '4',
      name: 'Ticket template.html',
      kind: 'code',
      size: '6 KB',
      bytes: 6,
      changed: '18 November',
      changedAt: 2,
    },
    {
      id: '5',
      name: 'Insurance letter.pdf',
      kind: 'pdf',
      size: '92 KB',
      bytes: 92,
      changed: '4 October',
      changedAt: 1,
    },
  ],
  Manuals: [
    {
      id: 'm1',
      name: 'Hub gears.pdf',
      kind: 'pdf',
      size: '8.2 MB',
      bytes: 8200,
      changed: 'Yesterday',
      changedAt: 9,
    },
    {
      id: 'm2',
      name: 'Road disc brakes.pdf',
      kind: 'pdf',
      size: '5.7 MB',
      bytes: 5700,
      changed: 'Yesterday',
      changedAt: 9,
    },
    {
      id: 'm3',
      name: 'Torque table.pdf',
      kind: 'pdf',
      size: '310 KB',
      bytes: 310,
      changed: '18 November',
      changedAt: 2,
    },
  ],
  Receipts: [],
}

function Browser({ view }: { view?: 'grid' }) {
  const [path, setPath] = useState(['Documents'])
  const here = path.at(-1) as string
  return (
    <FileBrowser
      key={here}
      className="max-w-4xl"
      defaultView={view}
      path={path.map((label) => ({ label, href: `#${label.toLowerCase()}` }))}
      files={folders[here] ?? []}
      onPath={(i) => setPath(path.slice(0, i + 1))}
      onOpen={(f) => f.kind === 'folder' && setPath([...path, f.name])}
      toolbar={
        <Button size="sm">
          <UploadSimpleIcon weight="bold" /> Upload
        </Button>
      }
      actions={(_, clear) => (
        <>
          <Button size="sm" variant="outline" onClick={clear}>
            <DownloadSimpleIcon /> Download
          </Button>
          <Button size="sm" variant="outline" onClick={clear}>
            <TrashIcon /> Delete
          </Button>
        </>
      )}
      empty={
        <Empty>
          <EmptyTitle>This folder is empty</EmptyTitle>
          <EmptyDescription>Drop files here, or take a photo of a receipt with your phone.</EmptyDescription>
          <EmptyActions>
            <Button size="sm" variant="outline">
              <FolderSimplePlusIcon /> New folder
            </Button>
          </EmptyActions>
        </Empty>
      }
    />
  )
}

export function WorkshopFiles() {
  return <Browser />
}

export function AsGrid() {
  return <Browser view="grid" />
}

export function Loading() {
  return (
    <FileBrowser
      className="max-w-4xl"
      loading
      path={[{ label: 'Documents', href: '#documents' }]}
      files={[]}
      onOpen={() => {}}
      onPath={() => {}}
    />
  )
}
