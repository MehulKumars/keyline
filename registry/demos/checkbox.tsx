import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

const rooms = ['Kitchen', 'Bathroom', 'Balcony']

/** A parent box that shows when only some rows are ticked. */
export function SelectAll() {
  const [picked, setPicked] = useState(['Kitchen'])
  return (
    <div className="grid gap-2.5">
      <Label>
        <Checkbox
          checked={picked.length === rooms.length}
          indeterminate={picked.length > 0 && picked.length < rooms.length}
          onCheckedChange={(on) => setPicked(on ? rooms : [])}
        />
        Deep clean these rooms
      </Label>
      <div className="grid gap-2.5 pl-6.5">
        {rooms.map((room) => (
          <Label key={room} className="font-normal">
            <Checkbox
              checked={picked.includes(room)}
              onCheckedChange={(on) => setPicked(on ? [...picked, room] : picked.filter((r) => r !== room))}
            />
            {room}
          </Label>
        ))}
      </div>
    </div>
  )
}

export function States() {
  return (
    <div className="grid gap-2.5">
      <Label className="font-normal">
        <Checkbox aria-invalid /> I have read the rental terms
      </Label>
      <Label className="font-normal text-muted-foreground">
        <Checkbox disabled /> Insurance (not offered for this car)
      </Label>
      <Label className="font-normal text-muted-foreground">
        <Checkbox disabled defaultChecked /> Roadside help, included
      </Label>
    </div>
  )
}
