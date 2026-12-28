import { useState } from 'react'
import { ColorPicker } from '@/components/ui/color-picker'

/** The colour of the water on a tabletop map. */
export function MapInk() {
  const [hex, setHex] = useState('#2f7f9e') // design-ok: the value being picked
  return (
    <ColorPicker
      label="Water colour"
      value={hex}
      onValueChange={setHex}
      saved={[
        { name: 'River', hex: '#2f7f9e' }, // design-ok: colours the person saved
        { name: 'Swamp', hex: '#5f7a4a' }, // design-ok: same
        { name: 'Lava', hex: '#c4512d' }, // design-ok: same
        { name: 'Ice', hex: '#cfe3ea' }, // design-ok: same
        { name: 'Night sea', hex: '#1c2f45' }, // design-ok: same
      ]}
    />
  )
}

export function WithOpacity() {
  return <ColorPicker label="Fog colour" alpha defaultValue="#8a5fb0b3" /> // design-ok: the value being picked
}
