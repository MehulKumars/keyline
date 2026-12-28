import { ArchiveIcon, CopyIcon, PrinterIcon, TrashIcon } from '@phosphor-icons/react'
import { PageHeader } from '@/components/blocks/page-header'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTab } from '@/components/ui/tabs'

const actions = [
  { label: 'Print ticket', icon: <PrinterIcon /> },
  { label: 'Copy job', icon: <CopyIcon /> },
  { label: 'Archive', icon: <ArchiveIcon /> },
  { label: 'Delete job', icon: <TrashIcon />, destructive: true },
]

export function OneJob() {
  return (
    <PageHeader
      title="Rear wheel rebuild"
      badge={<Badge variant="warning">Waiting for a part</Badge>}
      meta="Dawes Galaxy, brought in on Monday, promised for Thursday"
      primary={{ label: 'Mark as ready' }}
      actions={actions}
      tabs={
        <Tabs defaultValue="work">
          <TabsList className="shadow-none">
            <TabsTab value="work">Work</TabsTab>
            <TabsTab value="parts">Parts</TabsTab>
            <TabsTab value="messages">Messages</TabsTab>
          </TabsList>
        </Tabs>
      }
    />
  )
}

/** In a narrow column every action except the main one goes into the menu. */
export function NarrowColumn() {
  return (
    <div className="max-w-md">
      <PageHeader
        title="Hydraulic brake bleed and new pads, front and rear"
        meta="Orbea Vibe"
        primary={{ label: 'Mark as ready' }}
        actions={actions}
      />
    </div>
  )
}
