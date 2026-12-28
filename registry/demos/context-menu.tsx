import { CopyIcon, DownloadSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'

export function OnAFile() {
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="grid h-32 max-w-sm select-none place-items-center rounded-xl border border-border-strong border-dashed text-muted-foreground text-sm"
      >
        Right click or long press on site-plan.pdf
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          <DownloadSimpleIcon /> Download
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon /> Copy link
          <ContextMenuShortcut>Ctrl C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <TrashIcon /> Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
