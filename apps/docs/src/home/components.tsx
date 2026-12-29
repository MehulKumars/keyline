import type { ComponentType, ReactNode } from 'react'
import { Recording } from '@/demos/audio-player'
import { Team } from '@/demos/avatar'
import { Statuses } from '@/demos/badge'
import { Variants } from '@/demos/button'
import { Stay } from '@/demos/calendar'
import { SelectAll } from '@/demos/checkbox'
import { Inline } from '@/demos/command'
import { Invoices } from '@/demos/data-table'
import { FileActions } from '@/demos/dropdown-menu'
import { Receipts } from '@/demos/file-drop'
import { Quotas } from '@/demos/meter'
import { SignInCode } from '@/demos/otp-field'
import { WithDepth } from '@/demos/prompt-input'
import { Delivery } from '@/demos/radio-group'
import { AfterASession } from '@/demos/rating'
import { PriceRange } from '@/demos/slider'
import { Revenue } from '@/demos/stat'
import { Checkout } from '@/demos/stepper'
import { Settings } from '@/demos/switch'
import { ProjectSections } from '@/demos/tabs'
import { Birds } from '@/demos/tag-input'
import { Replay } from '@/demos/terminal'
import { Deploys } from '@/demos/timeline'
import { ArchiveWithUndo } from '@/demos/toast'
import { View } from '@/demos/toggle-group'
import { Steps } from '@/demos/tool-call'
import { TextEditor } from '@/demos/toolbar'
import { ProjectFiles } from '@/demos/tree'
import { cn } from '@/lib/cn'
import { ChapterSection } from './chapter'
import { Every } from './every'
import { Sheet, Tile } from './tile'

type Shown = [name: string, Demo: ComponentType]

const ASK: Shown[] = [
  ['calendar', Stay],
  ['slider', PriceRange],
  ['radio-group', Delivery],
  ['otp-field', SignInCode],
  ['checkbox', SelectAll],
  ['tag-input', Birds],
  ['file-drop', Receipts],
]
const ACT: Shown[] = [
  ['button', Variants],
  ['toggle-group', View],
  ['command', Inline],
  ['toolbar', TextEditor],
  ['dropdown-menu', FileActions],
  ['tabs', ProjectSections],
  ['switch', Settings],
  ['toast', ArchiveWithUndo],
  ['stepper', Checkout],
]
const SHOW: Shown[] = [
  ['stat', Revenue],
  ['meter', Quotas],
  ['badge', Statuses],
  ['tree', ProjectFiles],
  ['avatar', Team],
  ['timeline', Deploys],
  ['audio-player', Recording],
  ['rating', AfterASession],
]

/** What people come for, in three columns: something is asked, something is done, something is shown. */
function Column({ title, tiles, className }: { title: string; tiles: Shown[]; className?: string }) {
  return (
    <div className={className}>
      <h3 className="border-b bg-background px-4 py-3 font-semibold sm:px-6">{title}</h3>
      {/* The columns are never equally long. The last cell takes what is left. */}
      <ul className="flex flex-1 flex-col gap-px bg-border *:last:flex-1">
        {/* A phone has one column. A few of each are enough there, all of them are in the list below. */}
        {tiles.map(([name, Demo], i) => (
          <Tile key={name} name={name} className={cn(i > 3 && 'max-md:hidden')}>
            <Demo />
          </Tile>
        ))}
      </ul>
    </div>
  )
}

function Row({ children }: { children: ReactNode }) {
  return <Sheet className="border-t-0">{children}</Sheet>
}

export default function Components() {
  return (
    <ChapterSection id="components">
      <div className="grid gap-px border-y bg-border md:grid-cols-2 xl:grid-cols-3">
        <Column title="Ask for something" tiles={ASK} className="flex flex-col" />
        <Column title="Do something" tiles={ACT} className="flex flex-col" />
        <Column title="Show something" tiles={SHOW} className="flex flex-col md:max-xl:col-span-2" />
      </div>
      <Row>
        <Tile name="data-table" className="md:col-span-6 xl:col-span-12">
          <Invoices />
        </Tile>
        <Tile name="prompt-input" className="md:col-span-6 xl:col-span-4">
          <WithDepth />
        </Tile>
        <Tile name="tool-call" className="max-md:hidden md:col-span-3 xl:col-span-4">
          <Steps />
        </Tile>
        <Tile name="terminal" className="max-md:hidden md:col-span-3 xl:col-span-4">
          <Replay />
        </Tile>
      </Row>
      <Every of="components" first="button" />
    </ChapterSection>
  )
}
