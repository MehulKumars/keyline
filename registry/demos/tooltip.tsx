import { LinkIcon, TextBIcon, TextItalicIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const tools = [
  { label: 'Bold', keys: 'Ctrl B', Icon: TextBIcon },
  { label: 'Italic', keys: 'Ctrl I', Icon: TextItalicIcon },
  { label: 'Add link', keys: 'Ctrl K', Icon: LinkIcon },
]

/** The first one waits half a second. Move along the row and the rest answer at once. */
export function EditorTools() {
  return (
    <TooltipProvider>
      <div className="flex gap-1 pt-10">
        {tools.map(({ label, keys, Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label={label} />}>
              <Icon />
            </TooltipTrigger>
            <TooltipContent shortcut={keys}>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
