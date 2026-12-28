import { CaretUpDownIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

export function MoreSettings() {
  return (
    <Collapsible className="grid max-w-sm justify-items-start gap-1">
      <CollapsibleTrigger render={<Button variant="ghost" />}>
        Advanced settings <CaretUpDownIcon />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3.5 py-2 text-muted-foreground text-sm">
        Cache pages for one hour. Send logs to your own server. Keep deleted files for 30 days.
      </CollapsibleContent>
    </Collapsible>
  )
}
