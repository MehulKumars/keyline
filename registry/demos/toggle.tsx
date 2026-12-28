import { PushPinIcon, SpeakerSlashIcon } from '@phosphor-icons/react'
import { Toggle } from '@/components/ui/toggle'

export function Actions() {
  return (
    <div className="flex gap-2">
      <Toggle defaultPressed>
        <PushPinIcon /> Pinned
      </Toggle>
      <Toggle aria-label="Mute">
        <SpeakerSlashIcon />
      </Toggle>
      <Toggle disabled>Follow</Toggle>
    </div>
  )
}
