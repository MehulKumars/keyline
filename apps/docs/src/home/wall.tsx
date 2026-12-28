import type { ComponentType } from 'react'
import { Link } from 'react-router'
import { CopyButton } from '@/components/ui/copy-button'
import { Recording } from '@/demos/audio-player'
import { Team } from '@/demos/avatar'
import { Statuses } from '@/demos/badge'
import { BakerySales } from '@/demos/bar-list'
import { Variants } from '@/demos/button'
import { Stay } from '@/demos/calendar'
import { SelectAll } from '@/demos/checkbox'
import { MapInk } from '@/demos/color-picker'
import { Diet } from '@/demos/combobox'
import { Receipts } from '@/demos/file-drop'
import { SeedSwap } from '@/demos/flip-digits'
import { DeleteRecording } from '@/demos/hold-button'
import { Kinds } from '@/demos/input-group'
import { Package } from '@/demos/install-command'
import { Quotas } from '@/demos/meter'
import { OrderTotal } from '@/demos/number-roll'
import { SignInCode } from '@/demos/otp-field'
import { NewPassword } from '@/demos/password-field'
import { WithDepth } from '@/demos/prompt-input'
import { Delivery } from '@/demos/radio-group'
import { CanteenQueue } from '@/demos/range-chart'
import { AfterASession } from '@/demos/rating'
import { SetList } from '@/demos/reorder-list'
import { SeatsSold } from '@/demos/ring'
import { PriceRange } from '@/demos/slider'
import { FlatViewing } from '@/demos/stack-cards'
import { Settings } from '@/demos/switch'
import { Birds } from '@/demos/tag-input'
import { Replay } from '@/demos/terminal'
import { SendIssue } from '@/demos/timed-undo'
import { ArchiveWithUndo } from '@/demos/toast'
import { View } from '@/demos/toggle-group'
import { Steps } from '@/demos/tool-call'
import { ProjectFiles } from '@/demos/tree'
import { cn } from '@/lib/cn'
import { addCommand, partByName } from '../lib/catalog'

/** In reading order, column by column. Loud and quiet, tall and short take turns. */
const SHOWN: [string, ComponentType][] = [
  ['button', Variants],
  ['calendar', Stay],
  ['slider', PriceRange],
  ['range-chart', CanteenQueue],
  ['switch', Settings],
  ['stack-cards', FlatViewing],
  ['otp-field', SignInCode],
  ['tool-call', Steps],
  ['rating', AfterASession],
  ['file-drop', Receipts],
  ['audio-player', Recording],
  ['reorder-list', SetList],
  ['toggle-group', View],
  ['bar-list', BakerySales],
  ['radio-group', Delivery],
  ['terminal', Replay],
  ['avatar', Team],
  ['combobox', Diet],
  ['timed-undo', SendIssue],
  ['meter', Quotas],
  ['tree', ProjectFiles],
  ['flip-digits', SeedSwap],
  ['prompt-input', WithDepth],
  ['ring', SeatsSold],
  ['hold-button', DeleteRecording],
  ['color-picker', MapInk],
  ['badge', Statuses],
  ['input-group', Kinds],
  ['number-roll', OrderTotal],
  ['install-command', Package],
  ['tag-input', Birds],
  ['toast', ArchiveWithUndo],
  ['checkbox', SelectAll],
  ['password-field', NewPassword],
]

/** Parts at work on one ruled sheet. Everything here can be pressed, typed in or dragged. */
export function Wall() {
  return (
    <ul className="border-t [column-gap:0] [column-rule:1px_solid_var(--border)] md:columns-2 xl:columns-3 min-[1800px]:columns-4">
      {SHOWN.map(([name, Demo], i) => (
        <li
          key={name}
          // A phone has one column. Twelve are enough to get the idea, the rest is one press away.
          className={cn(
            'group/cell break-inside-avoid border-b px-4 pt-3 pb-8 sm:px-6',
            i >= 12 && 'max-md:hidden',
          )}
        >
          <div className="mb-3 flex h-8 items-center justify-between text-muted-foreground text-sm">
            <Link
              to={`/parts/${name}`}
              className="rounded-sm underline-offset-4 hover:text-foreground hover:underline"
            >
              {partByName.get(name)?.title}
            </Link>
            <CopyButton
              value={addCommand(name)}
              label={`Copy the command for ${partByName.get(name)?.title}`}
              className="-mr-2 pointer-fine:opacity-0 transition-opacity duration-quick focus-visible:opacity-100 group-hover/cell:opacity-100"
            />
          </div>
          <Demo />
        </li>
      ))}
    </ul>
  )
}
