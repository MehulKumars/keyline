'use client'

import {
  ArchiveIcon,
  DownloadSimpleIcon,
  FolderPlusIcon,
  ShareNetworkIcon,
  TrashIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import {
  ActionSheet,
  ActionSheetContent,
  ActionSheetGroup,
  ActionSheetItem,
  ActionSheetTrigger,
} from '@/components/ui/action-sheet'
import { Button } from '@/components/ui/button'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'

/** One recording, and what can be done with it. Deleting stands apart from the rest. */
export function Recording() {
  const [said, setSaid] = useState('')
  // It is open from the start here, and must not take the focus of the page around it.
  const [pressed, setPressed] = useState(false)
  return (
    <PhoneFrame>
      {(frame) => (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <ScreenHeader
            title="Rain on the tin roof"
            description="Recorded Sunday, 4 minutes 12 seconds"
            backLabel="Sounds"
            onBack={() => {}}
          />
          <p className="px-5 text-base">
            Shed door open, phone on the workbench. A blackbird starts at about two minutes, and the gutter
            overflows near the end.
          </p>
          <div className="px-5 pt-5">
            <ActionSheet defaultOpen modal={false}>
              <ActionSheetTrigger
                onClick={() => setPressed(true)}
                render={<Button variant="outline" size="lg" />}
              >
                What to do with it
              </ActionSheetTrigger>
              <ActionSheetContent
                container={frame}
                initialFocus={pressed}
                title="Rain on the tin roof"
                description="38 MB, only on this phone"
              >
                <ActionSheetGroup>
                  <ActionSheetItem icon={ShareNetworkIcon} onClick={() => setSaid('Link copied')}>
                    Share a link
                  </ActionSheetItem>
                  <ActionSheetItem icon={FolderPlusIcon} onClick={() => setSaid('Added to Garden')}>
                    Add to a collection
                  </ActionSheetItem>
                  <ActionSheetItem
                    icon={DownloadSimpleIcon}
                    disabled
                    description="Needs 38 MB, 12 MB are free"
                  >
                    Save as a file
                  </ActionSheetItem>
                  <ActionSheetItem icon={ArchiveIcon} onClick={() => setSaid('Archived')}>
                    Archive
                  </ActionSheetItem>
                </ActionSheetGroup>
                <ActionSheetGroup>
                  <ActionSheetItem
                    icon={TrashIcon}
                    destructive
                    description="There is no other copy"
                    onClick={() => setSaid('Deleted')}
                  >
                    Delete recording
                  </ActionSheetItem>
                </ActionSheetGroup>
              </ActionSheetContent>
            </ActionSheet>
            <p role="status" className="pt-3 text-muted-foreground text-sm">
              {said}
            </p>
          </div>
        </div>
      )}
    </PhoneFrame>
  )
}
