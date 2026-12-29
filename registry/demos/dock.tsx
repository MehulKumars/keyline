import {
  EraserIcon,
  EyedropperIcon,
  HandIcon,
  PaintBucketIcon,
  PencilSimpleIcon,
  TextTIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Dock, DockItem, DockSeparator } from '@/components/motion/dock'

const TOOLS = [
  { name: 'Pencil', Icon: PencilSimpleIcon },
  { name: 'Eraser', Icon: EraserIcon },
  { name: 'Fill', Icon: PaintBucketIcon },
  { name: 'Text', Icon: TextTIcon },
]
const VIEW = [
  { name: 'Pick a colour', Icon: EyedropperIcon },
  { name: 'Move the sheet', Icon: HandIcon },
]

/** Go along the row with the mouse, or Tab into it and use the arrow keys. */
export function DrawingTools() {
  const [tool, setTool] = useState('Pencil')
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-16 rounded-2xl bg-sunken px-3 pt-8 pb-6">
      <p className="text-muted-foreground text-sm">{tool} is in your hand</p>
      <Dock aria-label="Drawing tools">
        {TOOLS.map(({ name, Icon }) => (
          <DockItem key={name} label={name} active={tool === name} onClick={() => setTool(name)}>
            <Icon />
          </DockItem>
        ))}
        <DockSeparator className="max-sm:hidden" />
        {VIEW.map(({ name, Icon }) => (
          <DockItem key={name} label={name} active={tool === name} onClick={() => setTool(name)}>
            <Icon />
          </DockItem>
        ))}
      </Dock>
    </div>
  )
}
