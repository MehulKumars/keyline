import { Toggle } from '@base-ui/react/toggle'
import { LinkIcon, ListBulletsIcon, TextBIcon, TextItalicIcon } from '@phosphor-icons/react'
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from '@/components/ui/toolbar'

export function TextEditor() {
  return (
    <Toolbar aria-label="Formatting">
      <ToolbarGroup aria-label="Style">
        <ToolbarButton render={<Toggle defaultPressed />} aria-label="Bold">
          <TextBIcon />
        </ToolbarButton>
        <ToolbarButton render={<Toggle />} aria-label="Italic">
          <TextItalicIcon />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton aria-label="Bulleted list">
        <ListBulletsIcon />
      </ToolbarButton>
      <ToolbarButton>
        <LinkIcon /> Add link
      </ToolbarButton>
    </Toolbar>
  )
}
